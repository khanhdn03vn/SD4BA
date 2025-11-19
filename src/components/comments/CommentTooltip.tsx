import { CommentThread } from './types';
import { User } from 'lucide-react';

interface CommentTooltipProps {
  thread: CommentThread;
}

export function CommentTooltip({ thread }: CommentTooltipProps) {
  const firstComment = thread.comments[0];
  if (!firstComment) return null;

  return (
    <div className="bg-gray-900 text-white rounded-lg p-3 max-w-xs shadow-xl">
      <div className="flex items-start gap-2 mb-2">
        {firstComment.author.avatar ? (
          <img
            src={thread.comments[0].author.avatar}
            alt={thread.comments[0].author.name}
            className="size-6 rounded-full"
          />
        ) : (
          <div className="size-6 rounded-full bg-orange-500 flex items-center justify-center shrink-0">
            <User className="size-3 text-white" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="text-xs text-gray-300 mb-1">{firstComment.author.name}</div>
          <p className="text-sm line-clamp-3">{firstComment.content}</p>
        </div>
      </div>
      {thread.comments.length > 1 && (
        <div className="text-xs text-gray-400 pt-2 border-t border-gray-700">
          {thread.comments.length - 1} câu trả lời
        </div>
      )}
    </div>
  );
}