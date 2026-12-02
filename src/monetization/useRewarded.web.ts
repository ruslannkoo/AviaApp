export function useRewarded(_onReward: () => void) {
  return { available: false, loading: false, show: () => {} };
}
