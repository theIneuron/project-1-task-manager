'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function TasksPage() {
  const router = useRouter()
  const [tasks,   setTasks]   = useState([])
  const [user,    setUser]    = useState(null)
  const [title,   setTitle]   = useState('')
  const [loading, setLoading] = useState(true)
  const [adding,  setAdding]  = useState(false)

  // Auth tekshiruv + vazifalarni yuklash
  useEffect(() => {
    const token = localStorage.getItem('token')
    const saved = localStorage.getItem('user')
    if (!token) { router.push('/login'); return }

    setUser(JSON.parse(saved))
    fetchTasks(token)
  }, [router])

  const getToken = () => localStorage.getItem('token')

  const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`,
  })

  async function fetchTasks(token) {
    setLoading(true)
    const res = await fetch('/api/tasks', {
      headers: { Authorization: `Bearer ${token || getToken()}` },
    })
    if (res.status === 401) { router.push('/login'); return }
    const data = await res.json()
    setTasks(data)
    setLoading(false)
  }

  async function addTask(e) {
    e.preventDefault()
    if (!title.trim()) return
    setAdding(true)
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ title }),
    })
    const task = await res.json()
    setTasks(prev => [task, ...prev])
    setTitle('')
    setAdding(false)
  }

  async function toggleDone(task) {
    const res = await fetch(`/api/tasks/${task._id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ done: !task.done }),
    })
    const updated = await res.json()
    setTasks(prev => prev.map(t => t._id === updated._id ? updated : t))
  }

  async function deleteTask(id) {
    await fetch(`/api/tasks/${id}`, { method: 'DELETE', headers: authHeaders() })
    setTasks(prev => prev.filter(t => t._id !== id))
  }

  function logout() {
    localStorage.clear()
    router.push('/login')
  }

  const done    = tasks.filter(t => t.done)
  const pending = tasks.filter(t => !t.done)

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-slate-100">

      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xl font-bold text-indigo-600">✅ Task Manager</span>
          {user?.role === 'admin' && (
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
              ADMIN
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-500 hidden sm:block">
            {user?.name}
          </span>
          <button onClick={logout}
            className="text-sm text-slate-500 hover:text-red-500 font-medium transition-colors">
            Chiqish
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-10">

        {/* Qo'shish formasi */}
        <form onSubmit={addTask} className="flex gap-3 mb-8">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Yangi vazifa..."
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm shadow-sm"
          />
          <button type="submit" disabled={adding || !title.trim()}
            className="px-5 py-3 rounded-xl font-semibold text-white disabled:opacity-50 transition-all"
            style={{ background: 'linear-gradient(135deg,#6366f1,#818cf8)' }}>
            {adding ? '...' : 'Qo\'sh'}
          </button>
        </form>

        {/* Statistika */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: 'Jami', value: tasks.length,   color: '#6366f1', bg: '#eef2ff' },
            { label: 'Kutmoqda', value: pending.length, color: '#f59e0b', bg: '#fffbeb' },
            { label: 'Bajarildi', value: done.length,   color: '#10b981', bg: '#ecfdf5' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-4 text-center shadow-sm border border-slate-100">
              <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Vazifalar ro'yxati */}
        {loading ? (
          <div className="text-center text-slate-400 py-12">Yuklanmoqda...</div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">📋</div>
            <p className="text-slate-400">Hali vazifa yo'q. Birinchisini qo'shing!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {[...pending, ...done].map(task => (
              <div key={task._id}
                className="flex items-center gap-3 bg-white px-4 py-3.5 rounded-xl border border-slate-100 shadow-sm group transition-all hover:border-indigo-200">

                {/* Checkbox */}
                <button onClick={() => toggleDone(task)}
                  className="w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all"
                  style={{
                    borderColor: task.done ? '#10b981' : '#cbd5e1',
                    background:  task.done ? '#10b981' : 'transparent',
                  }}>
                  {task.done && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                    </svg>
                  )}
                </button>

                {/* Title */}
                <span className={`flex-1 text-sm ${task.done ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                  {task.title}
                </span>

                {/* O'chirish */}
                <button onClick={() => deleteTask(task._id)}
                  className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all p-1 rounded-lg">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
