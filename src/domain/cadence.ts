/** Every plan a habit can have, in days a week, most often first. */
export const plans = [7, 6, 5, 4, 3, 2, 1]

export function cadence(perWeek: number) {
  if (perWeek === 7) return 'Every day'
  if (perWeek === 1) return 'Once a week'
  if (perWeek === 2) return 'Twice a week'
  return `${perWeek} days a week`
}
