import { useAudioPlayer } from 'expo-audio';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { RwrScope } from '@/components/trainer/RwrScope';
import { HudButton, HudCard, HudScreen, HudText, StatRow } from '@/components/ui';
import { aircraft, getAircraft, getAirDefense, rwrSignatures, type Aircraft, type RwrSignature } from '@/data';
import { categoryLabel, generationLabel } from '@/data/labels';
import { rwrAudio } from '@/data/rwrAudio';
import { useAppStore } from '@/store/useAppStore';
import { selectTrainerUnlocked, useMonetization } from '@/store/useMonetization';
import { useTrainerStore } from '@/store/useTrainerStore';
import { QUESTIONS_PER_ROUND, SECONDS_PER_QUESTION, TRAINER_MODES, type TrainerModeId } from '@/trainer/modes';
import { buildQuiz, scoreAnswer, seededRng, type Question } from '@/utils/quiz';
import { formatDistance, formatLength, formatMach } from '@/utils/units';

type Item = { id: string; label: string; aircraft?: Aircraft; sig?: RwrSignature; bearing?: number };

const emitterName = (s: RwrSignature) => getAircraft(s.emitterId)?.name ?? getAirDefense(s.emitterId)?.name ?? s.emitterId;

/** Fresh seed per round (kept out of render so React Compiler rules hold). */
const newSeed = () => Date.now();

function buildRound(mode: TrainerModeId, seed: number): Question<Item>[] {
  const rng = seededRng(seed);
  if (mode === 'rwr') {
    // 'UAV' is a generic symbol, not a threat radar: leave it out of the drill.
    const pool: Item[] = rwrSignatures
      .filter((s) => s.code !== 'UAV')
      .map((s) => ({ id: s.code, label: emitterName(s), sig: s, bearing: Math.round(rng() * 360) }));
    return buildQuiz(pool, { count: QUESTIONS_PER_ROUND, options: 4, key: (i) => i.id, group: (i) => i.sig!.role, rng });
  }
  const pool: Item[] = aircraft.map((a) => ({ id: a.id, label: a.name, aircraft: a }));
  const group = (i: Item) => (i.aircraft!.category.startsWith('uav') ? 'uav' : 'crewed');
  return buildQuiz(pool, { count: QUESTIONS_PER_ROUND, options: 4, key: (i) => i.id, group, rng });
}

export default function QuizScreen() {
  const { mode: modeParam } = useLocalSearchParams<{ mode: string }>();
  const mode = TRAINER_MODES.find((m) => m.id === modeParam);
  const unlocked = useMonetization(selectTrainerUnlocked);

  if (!mode || mode.tier === 'pending' || (mode.tier === 'premium' && !unlocked)) {
    return (
      <HudScreen>
        <Stack.Screen options={{ title: 'TRAINER' }} />
        <HudCard title="Mode unavailable" tone="amber">
          <HudText>{mode?.pendingNote ?? 'This mode is locked. Unlock it from the Trainer tab.'}</HudText>
          <HudButton label="Back" variant="ghost" className="mt-3" onPress={() => router.back()} />
        </HudCard>
      </HudScreen>
    );
  }
  return <Round mode={mode.id} title={mode.title} />;
}

function Round({ mode, title }: { mode: TrainerModeId; title: string }) {
  const units = useAppStore((s) => s.units);
  const recordScore = useTrainerStore((s) => s.recordScore);
  const [seed, setSeed] = useState(newSeed);
  const questions = useMemo(() => buildRound(mode, seed), [mode, seed]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState<{ newBest: boolean } | null>(null);
  const [left, setLeft] = useState(SECONDS_PER_QUESTION);
  const startedAt = useRef(0);
  const player = useAudioPlayer(null);

  const q = questions[index];

  const playTone = () => {
    if (!q?.answer.sig) return;
    player.replace(rwrAudio[q.answer.sig.code]);
    player.seekTo(0);
    player.play();
  };

  // New question: start its clock and auto-play the tone in RWR mode.
  useEffect(() => {
    if (done) return;
    startedAt.current = Date.now();
    if (mode === 'rwr') playTone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, seed, done]);

  // Countdown; running out counts as a wrong answer.
  useEffect(() => {
    if (picked || done) return;
    const t = setTimeout(() => {
      if (left <= 1) {
        setLeft(0);
        setPicked('__timeout__');
      } else setLeft(left - 1);
    }, 1000);
    return () => clearTimeout(t);
  }, [left, picked, done]);

  const answer = (id: string) => {
    if (picked) return;
    const ok = id === q.answer.id;
    setPicked(id);
    if (ok) {
      setCorrect((c) => c + 1);
      setScore((s) => s + scoreAnswer(true, Date.now() - startedAt.current, SECONDS_PER_QUESTION * 1000));
    }
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setDone({ newBest: recordScore(mode, score) });
      return;
    }
    setPicked(null);
    setLeft(SECONDS_PER_QUESTION);
    setIndex((i) => i + 1);
  };

  const restart = () => {
    setSeed(newSeed());
    setLeft(SECONDS_PER_QUESTION);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setCorrect(0);
    setDone(null);
  };

  if (done) {
    return (
      <HudScreen>
        <Stack.Screen options={{ title: title.toUpperCase() }} />
        <HudCard title="Debrief" tone={done.newBest ? 'primary' : 'cyan'} meta={done.newBest ? 'NEW BEST' : undefined}>
          <StatRow label="Correct" value={`${correct} / ${questions.length}`} />
          <StatRow label="Score" value={String(score)} />
        </HudCard>
        <HudButton label="Fly again" onPress={restart} />
        <HudButton label="Back to trainer" variant="ghost" onPress={() => router.back()} />
      </HudScreen>
    );
  }

  return (
    <HudScreen>
      <Stack.Screen options={{ title: title.toUpperCase() }} />
      <View className="flex-row items-center justify-between">
        <HudText variant="label">
          Q {index + 1}/{questions.length}
        </HudText>
        <HudText variant="value" className="text-sm">
          {score} pts
        </HudText>
      </View>
      <View className="h-1.5 border border-hud-border" accessibilityLabel={`${left} seconds left`}>
        <View
          className={left <= 5 ? 'h-full bg-hud-red' : 'h-full bg-hud-primary'}
          style={{ width: `${(left / SECONDS_PER_QUESTION) * 100}%` }}
        />
      </View>

      {mode === 'rwr' && q.answer.sig ? (
        <HudCard title="Contact" tone="red">
          <View className="items-center">
            <RwrScope code={q.answer.sig.code} role={q.answer.sig.role} bearingDeg={q.answer.bearing ?? 0} />
          </View>
          <HudButton label="▶ Play tone" variant="ghost" className="mt-2" onPress={playTone} />
        </HudCard>
      ) : q.answer.aircraft ? (
        <IntelCard a={q.answer.aircraft} units={units} />
      ) : null}

      <View className="gap-2">
        {q.options.map((o) => {
          const isAnswer = o.id === q.answer.id;
          const isPicked = o.id === picked;
          const tone = !picked ? 'border-hud-border' : isAnswer ? 'border-hud-primary bg-hud-primary/15' : isPicked ? 'border-hud-red bg-hud-red/15' : 'border-hud-border opacity-50';
          return (
            <Pressable
              key={o.id}
              accessibilityRole="button"
              disabled={!!picked}
              onPress={() => answer(o.id)}
              className={`min-h-12 justify-center border px-3 py-2 ${tone}`}>
              <Text className="font-mono text-sm text-hud-text">{o.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {picked && (
        <View className="gap-2">
          <HudText className={picked === q.answer.id ? 'text-hud-primary' : 'text-hud-red'}>
            {picked === q.answer.id ? 'Correct.' : picked === '__timeout__' ? `Time up — ${q.answer.label}.` : `Negative — ${q.answer.label}.`}
          </HudText>
          <HudButton label={index + 1 >= questions.length ? 'Debrief' : 'Next'} onPress={next} />
        </View>
      )}
    </HudScreen>
  );
}

function IntelCard({ a, units }: { a: Aircraft; units: 'metric' | 'imperial' }) {
  return (
    <HudCard title="Intel card" tone="cyan">
      <StatRow label="Origin" value={a.originCountry} />
      <StatRow label="Type" value={`${categoryLabel[a.category]}${a.generation === 'UAV' ? '' : ` · ${generationLabel(a.generation)}`}`} />
      <StatRow label="First flight" value={String(a.firstFlight)} />
      <StatRow label="Sensor" value={a.sensors.radarName} />
      <StatRow label="Max speed" value={formatMach(a.specs.maxSpeedMach)} />
      <StatRow label="Wingspan" value={formatLength(a.specs.wingspanM, units)} />
      <StatRow label="Combat radius" value={formatDistance(a.specs.combatRadiusKm, units)} />
    </HudCard>
  );
}
