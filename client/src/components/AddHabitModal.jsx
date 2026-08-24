import { useState } from 'react'
import api from '../api'

export default function AddHabitModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', description: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function onChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/habits', form)
      onCreated()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create habit')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <h2>New Habit</h2>
        <form onSubmit={onSubmit}>
          <label>Name</label>
          <input name="name" required value={form.name} onChange={onChange} placeholder="e.g. Morning run" />

          <label>Description (optional)</label>
          <input name="description" value={form.description} onChange={onChange} placeholder="Brief description" />

          {error && <p className="error">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Creating…' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
