import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout'
import { generateRoadmapForGoal } from '../lib/roadmapService'
import { supabase } from '../lib/supabase'

function GoalSelectionPage() {
  const navigate = useNavigate()
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const loadGoals = async () => {
      const { data, error } = await supabase.from('goals').select('*').order('id')

      if (error) {
        setMessage(error.message)
      } else {
        setGoals(data)
      }
      setLoading(false)
    }

    loadGoals()
  }, [])

  const handleSelectGoal = async (goal) => {
    setMessage('')
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      navigate('/auth')
      return
    }

    const { error: profileError } = await supabase.from('profiles').upsert({
      id: user.id,
      selected_goal_id: goal.id,
    })

    if (profileError) {
      setMessage(profileError.message)
      return
    }

    const generated = generateRoadmapForGoal(goal.name)

    for (const item of generated) {
      const { error } = await supabase.from('roadmaps').upsert(
        {
          goal_id: goal.id,
          day_number: item.day_number,
          title: item.title,
          description: item.description,
        },
        { onConflict: 'goal_id,day_number' },
      )

      if (error) {
        setMessage(error.message)
        return
      }
    }

    navigate('/dashboard')
  }

  return (
    <AppLayout>
      <h2 className="text-2xl font-bold text-slate-900">Choose your goal</h2>
      <p className="mt-1 text-sm text-slate-600">
        Pick one focus area to start your daily roadmap.
      </p>

      {loading ? (
        <p className="mt-6 text-slate-500">Loading goals...</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {goals.map((goal) => (
            <button
              key={goal.id}
              className="rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-indigo-300 hover:bg-indigo-50"
              onClick={() => handleSelectGoal(goal)}
            >
              <h3 className="text-lg font-semibold text-slate-900">{goal.name}</h3>
              <p className="mt-1 text-sm text-slate-600">Start your roadmap now.</p>
            </button>
          ))}
        </div>
      )}

      {message && <p className="mt-4 text-sm text-rose-600">{message}</p>}
    </AppLayout>
  )
}

export default GoalSelectionPage
