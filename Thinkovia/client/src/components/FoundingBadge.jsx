export default function FoundingBadge({ number, compact = false }) {
  if (!number) return null

  return (
    <span
      title={`Founding Member #${number}`}
      className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200"
    >
      <span aria-hidden="true">★</span>
      {compact ? `Founder #${number}` : `Founding Member #${number}`}
    </span>
  )
}