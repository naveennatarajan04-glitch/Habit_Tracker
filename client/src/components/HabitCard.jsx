import { useState } from 'react'
import api from '../api'

export default function HabitCard({ habit, onRefresh }) {
  const [backfillDate, setBackfillDate] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function checkInToday() {
    setError('')
    setLoading(true)
    try {
      await api.post(`/habits/${habit.id}/checkin`, {})
      onRefresh()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to check in')
    } finally {
      setLoading(false)
    }
  }

  async function backfill(e) {
    e.preventDefault()
    if (!backfillDate) return
    setError('')
    setLoading(true)
    try {
      await api.post(`/habits/${habit.id}/checkin`, { date: backfillDate })
      setBackfillDate('')
      onRefresh()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to backfill')
    } finally {
      setLoading(false)
    }
  }

  async function deleteHabit() {
    if (!window.confirm(`Delete "${habit.name}"?`)) return
    try {
      await api.delete(`/habits/${habit.id}`)
      onRefresh()
    } catch {
      alert('Failed to delete')
    }
  }

  return (
    <div className={`habit-card ${habit.checkedInToday ? 'done' : ''}`}>
      <div className="habit-card-header">
        <div>
          <h3>{habit.name}</h3>
          {habit.description && <p className="habit-desc">{habit.description}</p>}
        </div>
        <button className="btn-delete" onClick={deleteHabit} aria-label="Delete habit">✕</button>
      </div>

      <div className="streak-row">
        <div className="streak-box">
          <span className="streak-number">{habit.currentStreak}</span>
          <span className="streak-label">current streak</span>
        </div>
        <div className="streak-box">
          <span className="streak-number">{habit.longestStreak}</span>
          <span className="streak-label">longest streak</span>
        </div>
      </div>

      {habit.checkedInToday ? (
        <p className="done-msg">✓ Done today</p>
      ) : (
        <button className="btn-checkin" onClick={checkInToday} disabled={loading}>
          {loading ? '…' : 'Check in today'}
        </button>
      )}

      <details className="backfill-section">
        <summary>Log a past date</summary>
        <form onSubmit={backfill} className="backfill-form">
          <input
            type="date"
            value={backfillDate}
            onChange={e => setBackfillDate(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>Log</button>
        </form>
      </details>

      {error && <p className="error">{error}</p>}
    </div>
  )
}
