export const periods = [
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 365, label: 'Year' },
]

/** How many days back the stats look. */
export const period = $state({ days: 90 })
