export default function CodeBlock({ code }) {
  if (!code) return null

  return (
    <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-3 text-sm text-slate-100">
      <code>{code}</code>
    </pre>
  )
}