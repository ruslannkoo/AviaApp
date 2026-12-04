/**
 * Slavic plural forms used by Ukrainian and Polish:
 * one (1, 21, 31… in uk; only 1 in pl), few (2–4, 22–24…), many (the rest).
 */
export function slavicPlural(
  count: number,
  forms: { one: string; few: string; many: string },
  oneOnlyForExactlyOne = false,
): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  let form: string;
  if (count === 1 || (!oneOnlyForExactlyOne && mod10 === 1 && mod100 !== 11)) form = forms.one;
  else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) form = forms.few;
  else form = forms.many;
  return `${count} ${form}`;
}
