import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { timeAgo } from '../utils/time.js'
import CodeBlock from '../components/CodeBlock.jsx'
import AnswerCard from '../components/AnswerCard.jsx'
import AnswerForm from '../components/AnswerForm.jsx'
import ReportButton from '../components/ReportButton.jsx'
import BlockButton from '../components/BlockButton.jsx'
import UserName from '../components/UserName.jsx'

export default function DoubtDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [doubt, setDoubt] = useState(null)
  const [answers, setAnswers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [acceptingId, setAcceptingId] = useState('')
  const [votingId, setVotingId] = useState('')
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([api(`/doubts/${id}`), api(`/doubts/${id}/answers`)])
      .then(([d, a]) => {
        if (!active) return
        setDoubt(d.doubt)
        setAnswers(a.answers)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  const handleAnswer = async (payload) => {
    const data = await api(`/doubts/${id}/answers`, { method: 'POST', body: payload })
    setAnswers((list) => [...list, data.answer])
    setDoubt((d) => ({ ...d, answersCount: d.answersCount + 1 }))
  }

  const handleAccept = async (answerId) => {
    setActionError('')
    setAcceptingId(answerId)
    try {
      await api(`/doubts/${id}/answers/${answerId}/accept`, { method: 'PATCH' })
      setAnswers((list) =>
        list
          .map((a) => ({ ...a, isAccepted: a._id === answerId }))
          .sort((a, b) => Number(b.isAccepted) - Number(a.isAccepted))
      )
      setDoubt((d) => ({ ...d, status: 'solved', acceptedAnswer: answerId }))
    } catch (err) {
      setActionError(err.message)
    } finally {
      setAcceptingId('')
    }
  }

  const handleHelpful = async (answerId) => {
    setActionError('')
    setVotingId(answerId)
    try {
      const res = await api(`/answers/${answerId}/helpful`, { method: 'POST' })
      setAnswers((list) =>
        list.map((a) =>
          a._id === answerId
            ? { ...a, helpfulCount: res.helpfulCount, helpfulByMe: res.helpful }
            : a
        )
      )
    } catch (err) {
      setActionError(err.message)
    } finally {
      setVotingId('')
    }
  }

  // Blocking an answer's author hides their answers on this page
  const handleAnswerAuthorBlocked = (userId) => {
    setAnswers((list) => list.filter((a) => a.author?._id !== userId))
  }

  // Blocking the doubt's author hides the doubt itself, so leave the page
  const handleDoubtAuthorBlocked = () => {
    navigate('/', { replace: true })
  }

  if (loading) {
    return <p className="py-10 text-center text-slate-500">Loading...</p>
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
        <p className="text-slate-700">{error}</p>
        <Link to="/" className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline">
          ← Back to doubts
        </Link>
      </div>
    )
  }

  const solved = doubt.status === 'solved'
  const isOwner = doubt.author?._id === user.id

  return (
    <div className="space-y-6">
      <Link to="/" className="text-sm font-medium text-indigo-600 hover:underline">
        ← Back to doubts
      </Link>

      <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-bold text-slate-900">{doubt.title}</h1>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
              solved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
            }`}
          >
            {solved ? 'Solved' : 'Open'}
          </span>
        </div>

        <p className="mt-3 whitespace-pre-wrap text-slate-800">{doubt.body}</p>
        <CodeBlock code={doubt.codeSnippet} />

        {doubt.tags?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {doubt.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span>Asked by</span>
            <UserName user={doubt.author} you={isOwner} />
            <span>· {timeAgo(doubt.createdAt)}</span>
          </span>

          {!isOwner && doubt.author && (
            <div className="flex items-center gap-3">
              <ReportButton targetType="doubt" targetId={doubt._id} />
              <BlockButton
                userId={doubt.author._id}
                userName={doubt.author.name}
                onBlocked={handleDoubtAuthorBlocked}
              />
            </div>
          )}
        </div>
      </article>

      <section className="space-y-3">
        <h2 className="font-semibold text-slate-900">
          {answers.length} {answers.length === 1 ? 'Answer' : 'Answers'}
        </h2>

        {actionError && (
          <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {actionError}
          </div>
        )}

        {answers.length === 0 ? (
          <p className="text-sm text-slate-500">No answers yet. Be the first to help!</p>
        ) : (
          answers.map((answer) => (
            <AnswerCard
              key={answer._id}
              answer={answer}
              currentUserId={user.id}
              canAccept={isOwner}
              accepting={acceptingId === answer._id}
              onAccept={handleAccept}
              onBlocked={handleAnswerAuthorBlocked}
              onHelpful={handleHelpful}
              voting={votingId === answer._id}
            />
          ))
        )}
      </section>

      <AnswerForm onSubmit={handleAnswer} />
    </div>
  )
}