import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AppLayout from '../components/AppLayout'
import { supabase } from '../lib/supabase'

function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [goalName, setGoalName] = useState('')
  const [tasks, setTasks] = useState([])
  const [completedMap, setCompletedMap] = useState({})
  const [message, setMessage] = useState('')

  const completedCount = useMemo(
    () => Object.values(completedMap).filter(Boolean).length,
    [completedMap],
  )

  const streak = useMemo(() => {
    let count = 0
    const sorted = [...tasks].sort((a, b) => a.day_number - b.day_number)
    for (const task of sorted) {
      if (completedMap[task.id]) count += 1
      else break
    }
    return count
  }, [tasks, completedMap])

  const loadDashboard = async () => {
    setLoading(true)
    setMessage('')

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setLoading(false)
      return
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('selected_goal_id, goals(name)')
      .eq('id', user.id)
      .single()

    if (profileError) {
      setMessage(profileError.message)
      setLoading(false)
      return
    }

    if (!profile?.selected_goal_id) {
      setLoading(false)
      return
    }

    setGoalName(profile.goals?.name ?? '')

    const { data: roadmapRows, error: roadmapError } = await supabase
      .from('roadmaps')
      .select('*')
      .eq('goal_id', profile.selected_goal_id)
      .order('day_number')

    if (roadmapError) {
      setMessage(roadmapError.message)
      setLoading(false)
      return
    }

    setTasks(roadmapRows)

    const roadmapIds = roadmapRows.map((row) => row.id)
    if (roadmapIds.length === 0) {
      setCompletedMap({})
      setLoading(false)
      return
    }

    const { data: progressRows, error: progressError } = await supabase
      .from('user_progress')
      .select('roadmap_id, completed')
      .eq('user_id', user.id)
      .in('roadmap_id', roadmapIds)

    if (progressError) {
      setMessage(progressError.message)
      setLoading(false)
      return
    }

    const map = {}
    for (const row of progressRows) {
      map[row.roadmap_id] = row.completed
    }
    setCompletedMap(map)
    setLoading(false)
  }

  useEffect(() => {
    const initialize = async () => {
      await loadDashboard()
    }
    void initialize()
  }, [])

  const toggleTask = async (roadmapId, checked) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase.from('user_progress').upsert(
      {
        user_id: user.id,
        roadmap_id: roadmapId,
        completed: checked,
      },
      { onConflict: 'user_id,roadmap_id' },
    )

    if (error) {
      setMessage(error.message)
      return
    }

    setCompletedMap((prev) => ({ ...prev, [roadmapId]: checked }))
  }

  return (
    <AppLayout>
      <h2 className="text-2xl font-bold text-slate-900">Your dashboard</h2>
      <p className="mt-1 text-sm text-slate-600">Track your daily roadmap and consistency.</p>

      {loading ? (
        <p className="mt-6 text-slate-500">Loading dashboard...</p>
      ) : !goalName ? (
        <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-slate-700">No goal selected yet.</p>
          <Link className="mt-2 inline-block text-indigo-600 hover:text-indigo-500" to="/goals">
            Choose a goal
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">Selected Goal</p>
              <p className="mt-1 font-semibold text-slate-900">{goalName}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">Completed Tasks</p>
              <p className="mt-1 font-semibold text-slate-900">
                {completedCount} / {tasks.length}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">Current Streak</p>
              <p className="mt-1 font-semibold text-slate-900">{streak} days</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {tasks.map((task) => (
              <label
                key={task.id}
                className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white p-4"
              >
                <input
                  checked={Boolean(completedMap[task.id])}
                  className="mt-1 h-4 w-4"
                  onChange={(event) => toggleTask(task.id, event.target.checked)}
                  type="checkbox"
                />
                <div>
                  <p className="font-semibold text-slate-900">
                    Day {task.day_number}: {task.title}
                  </p>
                  <p className="text-sm text-slate-600">{task.description}</p>
                </div>
              </label>
            ))}
          </div>
        </>
      )}

      {message && <p className="mt-4 text-sm text-rose-600">{message}</p>}
    </AppLayout>
  )
}

export default DashboardPage
