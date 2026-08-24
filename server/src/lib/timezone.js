const { DateTime } = require('luxon')

/**
 * Get the current local date string (YYYY-MM-DD) for a given IANA timezone.
 * This is the single source of truth for "what day is it for this user".
 */
function getTodayLocal(timezone) {
  return DateTime.now().setZone(timezone).toISODate()
}

/**
 * Validate a date string is a real calendar date and not in the future
 * relative to the user's local timezone.
 */
function validateLocalDate(dateStr, timezone) {
  const parsed = DateTime.fromISO(dateStr, { zone: timezone })
  if (!parsed.isValid) {
    return { valid: false, error: 'Invalid date format. Use YYYY-MM-DD.' }
  }

  const today = DateTime.now().setZone(timezone).startOf('day')
  const input = parsed.startOf('day')

  if (input > today) {
    return { valid: false, error: 'Cannot log a future date.' }
  }

  return { valid: true }
}

/**
 * Calculate current streak and longest streak from an array of localDate strings.
 * Streak = consecutive days ending on today or yesterday (no gap).
 */
function calculateStreaks(localDates, timezone) {
  if (!localDates || localDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 }
  }

  // Sort ascending
  const sorted = [...localDates].sort()

  // Convert to Luxon DateTime objects (in the user's timezone for correct day math)
  const days = sorted.map(d => DateTime.fromISO(d, { zone: timezone }).startOf('day'))

  let longestStreak = 1
  let runLength = 1

  for (let i = 1; i < days.length; i++) {
    const diff = days[i].diff(days[i - 1], 'days').days
    if (diff === 1) {
      runLength++
      if (runLength > longestStreak) longestStreak = runLength
    } else if (diff > 1) {
      runLength = 1
    }
    // diff === 0 means duplicate — shouldn't happen due to DB unique constraint but safe to skip
  }

  // Current streak: count backward from today
  const today = DateTime.now().setZone(timezone).startOf('day')
  const yesterday = today.minus({ days: 1 })

  // The streak is only "active" if the last check-in was today or yesterday
  const lastDay = days[days.length - 1]
  const lastDiff = today.diff(lastDay, 'days').days

  let currentStreak = 0
  if (lastDiff <= 1) {
    // Walk backward from the end counting consecutive days
    currentStreak = 1
    for (let i = days.length - 2; i >= 0; i--) {
      const diff = days[i + 1].diff(days[i], 'days').days
      if (diff === 1) {
        currentStreak++
      } else {
        break
      }
    }
  }

  return { currentStreak, longestStreak: Math.max(longestStreak, currentStreak) }
}

module.exports = { getTodayLocal, validateLocalDate, calculateStreaks }
