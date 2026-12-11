import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PublicHeader from '../components/PublicHeader.jsx'
import PublicFooter from '../components/PublicFooter.jsx'
import Reveal from '../components/Reveal.jsx'

// Hide the member count until it reaches this number. Set to 0 to always show it.
const MIN_TO_SHOW = 10

const STEPS = [
  {
    title: 'Ask a doubt',
    text: 'Post your question with code and tags. No question is too basic here.',
  },
  {
    title: 'Get peer answers',
    text: 'Other learners and developers reply. You pick the best answer and mark it solved.',
  },
  {
    title: 'Share daily progress',
    text: 'Post what you learned today, keep your streak alive, and stay consistent.',
  },
]

const FEATURES = [
  {
    icon: '💬',
    title: 'Doubts that get answers',
    text: 'Ask in English or Hinglish, whatever feels natural. Real people reply.',
  },
  {
    icon: '✅',
    title: 'Best answer, clearly marked',
    text: 'The person who asked picks the answer that worked, so the next learner finds it fast.',
  },
  {
    icon: '🔥',
    title: 'Daily streaks',
    text: 'One short progress post a day builds a habit you can see and be proud of.',
  },
  {
    icon: '🛡️',
    title: 'A safer community',
    text: 'Adults only (18+), with report and block tools from day one.',
  },
]

const TOPICS = [
  'React and hooks',
  'JavaScript basics and async code',
  'HTML and CSS layouts',
  'Node.js and Express',
  'MongoDB and databases',
  'Git and GitHub',
  'Debugging errors',
  'Projects and portfolios',
]

const FAQS = [
  {
    q: 'Is THINKOVIA free?',
    a: 'Yes. THINKOVIA is free to join and use during the beta.',
  },
  {
    q: 'Who can join THINKOVIA?',
    a: 'Beginner developers and students in India who are 18 or older. You confirm your age when you sign up.',
  },
  {
    q: 'Can I ask my coding doubts in Hinglish?',
    a: 'Yes. You can post in English or Hinglish, whichever feels natural to you.',
  },
  {
    q: 'What is a streak?',
    a: 'A streak counts the days in a row that you post a short progress update about what you learned. Miss a day and it starts again from one.',
  },
  {
    q: 'How do I keep the community safe?',
    a: 'Every post and answer has a report button, and you can block any user. Read the community rules to see what is not allowed.',
  },
]

function PreviewCard() {
  return (
    <div className="anim-float relative mx-auto w-full max-w-md">
      <div className="rounded-2xl bg-white p-4 shadow-lg ring-1 ring-slate-200">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Preview
        </p>

        <div className="mt-2 flex items-start justify-between gap-3">
          <p className="font-semibold text-slate-900">Why does my useEffect run twice?</p>
          <span className="shrink-0 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
            Solved
          </span>
        </div>

        <p className="mt-1 text-sm text-slate-600">
          I added a console.log inside useEffect and it prints two times while I develop.
        </p>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {['react', 'hooks'].map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700"
            >
              #{tag}
            </span>
          ))}
        </div>

        <div className="mt-3 rounded-xl bg-green-50 p-3 ring-1 ring-green-200">
          <p className="text-xs font-semibold text-green-700">✓ Best answer</p>
          <p className="mt-1 text-sm text-slate-700">
            That is React Strict Mode. In development it runs effects twice to help you catch
            bugs. It does not happen in production.
          </p>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-2 rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-slate-200 sm:-left-8">
        <p className="text-2xl font-bold text-orange-500">
          <span className="anim-flame">🔥</span> 7
        </p>
        <p className="text-xs text-slate-500">day streak</p>
      </div>
    </div>
  )
}

function CommunityStats({ stats }) {
  if (!stats) return null

  const spotsLeft = Math.max(stats.foundingLimit - stats.foundingTaken, 0)
  const showCount = stats.users >= MIN_TO_SHOW

  return (
    <div
      className="anim-fade-up mt-4 flex flex-wrap items-center gap-2 text-sm"
      style={{ animationDelay: '450ms' }}
    >
      {showCount && (
        <span className="rounded-full bg-white px-3 py-1 font-medium text-slate-700 ring-1 ring-slate-200">
          👥 {stats.users} learners have joined
        </span>
      )}
      {spotsLeft > 0 && (
        <span className="rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-800 ring-1 ring-amber-200">
          ⭐ {spotsLeft} of {stats.foundingLimit} Founding Member spots left
        </span>
      )}
    </div>
  )
}

export default function Landing() {
  const [stats, setStats] = useState(null)

  // Wake the backend up in the background so signup feels fast
  useEffect(() => {
    const api = import.meta.env.VITE_API_URL
    if (!api) return
    fetch(`${api}/health`).catch(() => {})
  }, [])

  // Public signup numbers (counts only)
  useEffect(() => {
    const api = import.meta.env.VITE_API_URL
    if (!api) return
    let active = true
    fetch(`${api}/stats`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.users === 'number') setStats(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <PublicHeader />

      <main>
        <section className="bg-linear-to-b from-indigo-50 to-white">
          <div className="mx-auto grid max-w-5xl items-center gap-12 px-4 pb-20 pt-12 md:grid-cols-2 md:pt-20">
            <div>
              <p
                className="anim-fade-up inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700"
              >
                Beta · Made for Indian learners
              </p>

              <h1
                className="anim-fade-up mt-4 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl"
                style={{ animationDelay: '100ms' }}
              >
                Ask coding doubts. Share progress. Grow together.
              </h1>

              <p
                className="anim-fade-up mt-4 text-lg text-slate-600"
                style={{ animationDelay: '200ms' }}
              >
                THINKOVIA is a free coding doubt community for beginner developers and students in
                India. Ask your coding doubts, get answers from peers, build a daily learning
                streak, and grow together. Post in English or Hinglish.
              </p>

              <div
                className="anim-fade-up mt-6 flex flex-wrap items-center gap-3"
                style={{ animationDelay: '300ms' }}
              >
                <Link
                  to="/register"
                  className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  Join the beta
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl px-5 py-3 font-semibold text-slate-700 ring-1 ring-slate-300 transition hover:bg-slate-50"
                >
                  I already have an account
                </Link>
              </div>

              <p className="anim-fade-up mt-3 text-sm text-slate-500" style={{ animationDelay: '400ms' }}>
                Free to join. 18+ only.
              </p>

              <CommunityStats stats={stats} />
            </div>

            <div className="anim-fade-up pb-6" style={{ animationDelay: '250ms' }}>
              <PreviewCard />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16">
          <Reveal>
            <h2 className="text-center text-3xl font-bold tracking-tight">How it works</h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-slate-600">
              Three small steps. Learn something every day.
            </p>
          </Reveal>

          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title}>
                <Reveal delay={i * 120} className="h-full">
                  <div className="h-full rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
                      {i + 1}
                    </span>
                    <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                    <p className="mt-1 text-slate-600">{step.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-slate-50">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <Reveal>
              <h2 className="text-center text-3xl font-bold tracking-tight">
                Built for learning, not scrolling
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {FEATURES.map((f, i) => (
                <Reveal key={f.title} delay={(i % 2) * 120} className="h-full">
                  <div className="h-full rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                    <p className="text-2xl" aria-hidden="true">
                      {f.icon}
                    </p>
                    <h3 className="mt-2 text-lg font-semibold">{f.title}</h3>
                    <p className="mt-1 text-slate-600">{f.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16">
          <Reveal>
            <h2 className="text-center text-3xl font-bold tracking-tight">
              What can you ask about?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-slate-600">
              Any coding doubt a beginner has. Here are some topics people ask about.
            </p>
          </Reveal>

          <ul className="mt-8 flex flex-wrap justify-center gap-3">
            {TOPICS.map((topic) => (
              <li
                key={topic}
                className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700"
              >
                {topic}
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-slate-50">
          <div className="mx-auto max-w-3xl px-4 py-16">
            <Reveal>
              <h2 className="text-center text-3xl font-bold tracking-tight">
                Frequently asked questions
              </h2>
            </Reveal>

            <div className="mt-8 space-y-3">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
                >
                  <summary className="cursor-pointer font-semibold text-slate-900">
                    {item.q}
                  </summary>
                  <p className="mt-2 text-slate-600">{item.a}</p>
                </details>
              ))}
            </div>

            <p className="mt-6 text-center text-sm text-slate-500">
              Read the{' '}
              <Link to="/rules" className="font-medium text-indigo-600 hover:underline">
                community rules
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16">
          <Reveal>
            <div className="rounded-3xl bg-indigo-600 px-6 py-12 text-center text-white">
              <h2 className="text-3xl font-bold tracking-tight">Start your streak today</h2>
              <p className="mx-auto mt-2 max-w-xl text-indigo-100">
                THINKOVIA is in beta, so you are early. Join, ask your first doubt, and help
                shape what we build next.
              </p>
              <Link
                to="/register"
                className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 transition hover:bg-indigo-50"
              >
                Join the beta
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}