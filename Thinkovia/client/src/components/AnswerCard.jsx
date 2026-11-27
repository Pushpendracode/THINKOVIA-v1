import CodeBlock from './CodeBlock.jsx'
import ReportButton from './ReportButton.jsx'
import BlockButton from './BlockButton.jsx'
import UserName from './UserName.jsx'
import { timeAgo } from '../utils/time.js'

export default function AnswerCard({
  answer,
  currentUserId,
  canAccept,
  accepting,
  onAccept,
  onBlocked,
}) {
  const isMine = answer.author?._id === currentUserId

  return (
    <div
      className={`rounded-2xl p-4 shadow-sm ring-1 ${
        answer.isAccepted ? 'bg-green-50 ring-green-300' : 'bg-white ring-slate-200'
      }`}
    >
      {answer.isAccepted && (
        <p className="mb-2 text-sm font-semibold text-green-700">✓ Best answer</p>
      )}

      <p className="whitespace-pre-wrap text-slate-800">{answer.body}</p>
      <CodeBlock code={answer.codeSnippet} />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <UserName user={answer.author} you={isMine} />
          <span>· {timeAgo(answer.createdAt)}</span>
        </span>

        <div className="flex items-center gap-3">
          {canAccept && !answer.isAccepted && (
            <button
              onClick={() => onAccept(answer._id)}
              disabled={accepting}
              className="rounded-lg border border-green-600 px-3 py-1 font-medium text-green-700 hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {accepting ? 'Saving...' : 'Mark as best answer'}
            </button>
          )}

          {!isMine && answer.author && (
            <>
              <ReportButton targetType="answer" targetId={answer._id} />
              <BlockButton
                userId={answer.author._id}
                userName={answer.author.name}
                onBlocked={onBlocked}
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}