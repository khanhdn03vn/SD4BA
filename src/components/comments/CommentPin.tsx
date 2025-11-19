import { MessageCircle, Check } from 'lucide-react';
import { CommentThread } from './types';

interface CommentPinProps {
  thread: CommentThread;
  number: number;
  isActive: boolean;
  onClick: () => void;
}

export function CommentPin({ thread, number, isActive, onClick }: CommentPinProps) {
  const isResolved = thread.status === 'resolved';
  
  return (
    <div
      className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2 z-50"
      style={{
        left: `${thread.position.x}px`,
        top: `${thread.position.y}px`,
      }}
      onClick={onClick}
    >
      <div
        className={`relative flex items-center justify-center size-8 rounded-full shadow-lg transition-all ${
          isActive
            ? 'bg-orange-500 ring-4 ring-orange-200 scale-110'
            : isResolved
            ? 'bg-green-500 hover:scale-110'
            : 'bg-orange-500 hover:scale-110'
        }`}
      >
        {isResolved ? (
          <Check className="size-4 text-white" />
        ) : (
          <MessageCircle className="size-4 text-white" />
        )}
        
        {/* Number badge */}
        <div className={`absolute -top-1 -right-1 size-5 rounded-full flex items-center justify-center text-[10px] ${
          isActive ? 'bg-white text-orange-600' : 'bg-orange-100 text-orange-700'
        }`}>
          {number}
        </div>

        {/* Unread indicator */}
        {!isResolved && thread.comments.length > 1 && (
          <div className="absolute -bottom-1 -right-1 size-3 bg-blue-500 rounded-full border-2 border-white" />
        )}
      </div>
    </div>
  );
}