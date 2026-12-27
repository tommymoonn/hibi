import { expect, it } from 'vitest'
import { readAmount } from '../src/domain/measure'

// Misread, either would save a number many times too large or too small.
it.each([
  ['76,2', 76.2],
  ['1,850', 1850],
])('reads the comma in %s as it was meant', (text, amount) => {
  expect(readAmount(text, null)).toBe(amount)
})

it('adds what follows a plus to the number already there', () => {
  expect(readAmount('+450', 1400)).toBe(1850)
  expect(readAmount('+450', null)).toBe(450)
  expect(readAmount('450', 1400)).toBe(450)
})

it('tells a cleared field from one it cannot read', () => {
  expect(readAmount(' ', 76)).toBeNull()
  expect(readAmount('7o', 76)).toBeUndefined()
})
