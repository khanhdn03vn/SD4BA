import { useState } from 'react';
import { Reply, Check, RotateCcw, MoreVertical, User } from 'lucide-react';
import { Button } from '../ui/button';
import { Comment, TeamMember } from './types';
import { CommentComposer } from './CommentComposer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

interface CommentThreadProps {
  comments: Comment[];
  isResolved: boolean;
  onReply: (content: string, mentions: string[]) => void;
  onResolve: () => void;
  onReopen: () => void;
  onDelete?: (commentId: string) => void;
  teamMembers: TeamMember[];
  currentUserId: string;
}

export function CommentThread({
  comments,
  isResolved,
  onReply,
  onResolve,
  onReopen,
  onDelete,
  teamMembers,
  currentUserId,
}: CommentThreadProps) {
  const [showReplyBox, setShowReplyBox] = useState(false);

  const handleReply = (content: string, mentions: string[]) => {
    onReply(content, mentions);
    setShowReplyBox(false);
  };

  const renderComment = (comment: Comment, isReply: boolean = false) => {
    return (
      <div
        key={comment.id}
        className={`group ${isReply ? 'ml-11 mt-3' : ''}`}
      >
        <div className="flex gap-3">
          {comment.author.avatar ? (
            <img
              src={comment.author.avatar}
              alt={comment.author.name}
              className="size-9 rounded-full"
            />
          ) : (
            <div className="size-9 rounded-full bg-orange-500 flex items-center justify-center shrink-0">
              <User className="size-4 text-white" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-gray-900">{comment.author.name}</span>
                  {comment.isEdited && (
                    <span className="text-xs text-gray-400 ml-2">(đã chỉnh sửa)</span>
                  )}
                </div>
                {comment.author.id === currentUserId && onDelete && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="size-3.5 text-gray-500" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => onDelete(comment.id)}
                        className="text-red-600"
                      >
                        Xóa bình luận
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              <div className="text-gray-700 whitespace-pre-wrap break-words text-[15px] leading-relaxed">
                {comment.content}
              </div>
            </div>

            <div className="flex items-center gap-1 mt-1 ml-1">
              <span className="text-xs text-gray-500">
                {formatTime(comment.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor(
      (now.getTime() - new Date(date).getTime()) / 1000
    );

    if (diffInSeconds < 60) {
      return 'Vừa xong';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} phút trước`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} giờ trước`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} ngày trước`;
    } else {
      return new Date(date).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* Main comment */}
      {comments.length > 0 && renderComment(comments[0])}

      {/* Replies */}
      {comments.slice(1).map((comment) => renderComment(comment, true))}

      {/* Reply box */}
      {!isResolved && showReplyBox && (
        <div className="ml-10">
          <CommentComposer
            onSubmit={handleReply}
            onCancel={() => setShowReplyBox(false)}
            placeholder="Viết câu trả lời..."
            teamMembers={teamMembers}
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
        {!isResolved ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowReplyBox(!showReplyBox)}
            >
              <Reply className="size-4 mr-1" />
              Trả lời
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onResolve}
              className="text-green-600 hover:text-green-700 hover:bg-green-50"
            >
              <Check className="size-4 mr-1" />
              Giải quyết
            </Button>
          </>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReopen}
            className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
          >
            <RotateCcw className="size-4 mr-1" />
            Mở lại
          </Button>
        )}
      </div>
    </div>
  );
}