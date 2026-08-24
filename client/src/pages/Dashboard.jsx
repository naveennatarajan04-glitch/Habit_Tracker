import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'
import HabitCard from '../components/HabitCard'
import AddHabitModal from '../components/AddHabitModal'

export default function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [habits, setHabits] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)

  const fetchHabits = useCallback(async () => {
    try {
      const { data } = await api.get('/habits')
      setHabits(data)
    } catch {
      // 401 handled by interceptor
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchHabits() }, [fetchHabits])

  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="dashboard">
      <header className="dash-header">
        <div>
          <h1>My Habits</h1>
          <span className="tz-badge">{user.timezone}</span>
        </div>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => setShowAdd(true)}>+ New Habit</button>
          <button className="btn-ghost" onClick={logout}>Log out</button>
        </div>
      </header>

      {loading ? (
        <p className="center-msg">Loading…</p>
      ) : habits.length === 0 ? (
        <p className="center-msg">No habits yet. Add your first one!</p>
      ) : (
        <div className="habit-grid">
          {habits.map(h => (
            <HabitCard key={h.id} habit={h} onRefresh={fetchHabits} />
          ))}
        </div>
      )}

      {showAdd && (
        <AddHabitModal
          onClose={() => setShowAdd(false)}
          onCreated={() => { setShowAdd(false); fetchHabits() }}
        />
      )}
    </div>
  )
}
