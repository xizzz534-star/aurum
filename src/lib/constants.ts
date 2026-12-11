export const COMMISSION = 0.001;
export const START_BALANCE = 100_000;

export function round(n: number): number {
  return Math.round(n * 100) / 100;
}
