import { MILESTONES, nextMilestone } from '../utils/milestones.js'

export default function StreakBadges({ longest }) {
  const next = nextMilestone(longest)

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <h2 className="font-semibold text-slate-900">Streak badges</h2>

      <div className="mt-3 flex flex-wrap gap-2">
        {MILESTONES.map((m) => {
          const earned = longest >= m
          return (
            <span
              key={m}
              title={earned ? `Reached a ${m}-day streak` : `Reach a ${m}-day streak to unlock`}
              className={`rounded-full px-3 py-1 text-sm font-medium ring-1 ${
                earned
                  ? 'bg-orange-50 text-orange-700 ring-orange-200'
                  : 'bg-slate-50 text-slate-400 ring-slate-200'
              }`}
            >
              {earned ? '🔥' : '🔒'} {m} days
            </span>
          )
        })}
      </div>

      <p className="mt-3 text-sm text-slate-500">
        {next
          ? `Next badge at ${next} days. Your longest streak is ${longest}.`
          : 'You have unlocked every badge. Legend!'}
      </p>
    </section>
  )
}