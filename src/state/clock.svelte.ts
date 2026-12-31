import './calendar.svelte'
import { currentDay, isLate, nextChange } from '../domain/day'

class Clock {
  today = $state(currentDay(new Date()))
  /** Past midnight, and still on the day before. */
  isLate = $state(isLate(new Date()))

  /** Follows the date for as long as the app stays open. */
  start() {
    let timer: number
    const update = () => {
      clearTimeout(timer)
      const now = new Date()
      this.today = currentDay(now)
      this.isLate = isLate(now)
      timer = window.setTimeout(update, nextChange(now) - now.getTime() + 50)
    }
    update()
    // Timers stop while a device sleeps.
    document.addEventListener('visibilitychange', update)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }
}

export const clock = new Clock()
