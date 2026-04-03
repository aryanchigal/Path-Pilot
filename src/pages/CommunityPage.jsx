import { useEffect, useState } from 'react'
import AppLayout from '../components/AppLayout'
import { supabase } from '../lib/supabase'

function CommunityPage() {
  const [comments, setComments] = useState([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadComments = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('comments')
      .select('id, content, created_at, profiles(full_name)')
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) {
      setMessage(error.message)
    } else {
      setComments(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    const initialize = async () => {
      await loadComments()
    }
    void initialize()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!content.trim()) return

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    const { error } = await supabase.from('comments').insert({
      user_id: user.id,
      content: content.trim(),
    })

    if (error) {
      setMessage(error.message)
      return
    }

    setContent('')
    await loadComments()
  }

  return (
    <AppLayout>
      <h2 className="text-2xl font-bold text-slate-900">Community</h2>
      <p className="mt-1 text-sm text-slate-600">
        Share quick updates and learn with other students.
      </p>

      <form className="mt-4 flex gap-2" onSubmit={handleSubmit}>
        <input
          className="flex-1 rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500"
          onChange={(event) => setContent(event.target.value)}
          placeholder="Write a comment..."
          value={content}
        />
        <button className="rounded-md bg-slate-900 px-4 py-2 text-white hover:bg-slate-700" type="submit">
          Post
        </button>
      </form>

      {loading ? (
        <p className="mt-4 text-slate-500">Loading comments...</p>
      ) : (
        <div className="mt-4 space-y-3">
          {comments.map((comment) => (
            <article key={comment.id} className="rounded-lg border border-slate-200 bg-white p-3">
              <p className="text-sm text-slate-900">{comment.content}</p>
              <p className="mt-1 text-xs text-slate-500">
                {comment.profiles?.full_name || 'User'} -{' '}
                {new Date(comment.created_at).toLocaleString()}
              </p>
            </article>
          ))}
        </div>
      )}

      {message && <p className="mt-4 text-sm text-rose-600">{message}</p>}
    </AppLayout>
  )
}

export default CommunityPage
