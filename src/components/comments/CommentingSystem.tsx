import { useState, useCallback, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button } from '../ui/button';
import { CommentThread, TeamMember, Comment } from './types';
import { CommentPin } from './CommentPin';
import { CommentsPanel } from './CommentsPanel';
import { CommentComposer } from './CommentComposer';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { CommentTooltip } from './CommentTooltip';

interface CommentingSystemProps {
  diagramId: string;
  currentUserId: string;
  teamMembers: TeamMember[];
  onPanToComment?: (x: number, y: number) => void;
  isCommentModeActive?: boolean;
}

export function CommentingSystem({
  diagramId,
  currentUserId,
  teamMembers,
  onPanToComment,
  isCommentModeActive = false,
}: CommentingSystemProps) {
  const [commentMode, setCommentMode] = useState(false);
  const [showPanel, setShowPanel] = useState(false);
  const [threads, setThreads] = useState<CommentThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | undefined>();
  const [newCommentPosition, setNewCommentPosition] = useState<{ x: number; y: number } | null>(null);

  // Sync with external comment mode
  useEffect(() => {
    setCommentMode(isCommentModeActive);
  }, [isCommentModeActive]);

  // Mock current user
  const currentUser = teamMembers[0] || {
    id: currentUserId,
    name: 'Business Analyst',
    email: 'ba@company.com',
    role: 'Business Analyst',
  };

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!commentMode) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setNewCommentPosition({ x, y });
  }, [commentMode]);

  const handleCreateThread = (content: string, mentions: string[]) => {
    if (!newCommentPosition) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      threadId: `thread-${Date.now()}`,
      author: currentUser,
      content,
      mentions,
      createdAt: new Date(),
      isEdited: false,
    };

    const newThread: CommentThread = {
      id: newComment.threadId,
      diagramId,
      position: newCommentPosition,
      comments: [newComment],
      status: 'open',
      createdBy: currentUserId,
      createdAt: new Date(),
    };

    setThreads([...threads, newThread]);
    setNewCommentPosition(null);
    setActiveThreadId(newThread.id);
    setShowPanel(true);
  };

  const handleReply = (threadId: string, content: string, mentions: string[]) => {
    setThreads(threads.map(thread => {
      if (thread.id === threadId) {
        const newComment: Comment = {
          id: `comment-${Date.now()}`,
          threadId,
          author: currentUser,
          content,
          mentions,
          createdAt: new Date(),
          isEdited: false,
        };
        return {
          ...thread,
          comments: [...thread.comments, newComment],
        };
      }
      return thread;
    }));
  };

  const handleResolve = (threadId: string) => {
    setThreads(threads.map(thread => {
      if (thread.id === threadId) {
        return {
          ...thread,
          status: 'resolved' as const,
          resolvedAt: new Date(),
          resolvedBy: currentUserId,
        };
      }
      return thread;
    }));
  };

  const handleReopen = (threadId: string) => {
    setThreads(threads.map(thread => {
      if (thread.id === threadId) {
        return {
          ...thread,
          status: 'open' as const,
          resolvedAt: undefined,
          resolvedBy: undefined,
        };
      }
      return thread;
    }));
  };

  const handleThreadClick = (threadId: string) => {
    setActiveThreadId(threadId);
    const thread = threads.find(t => t.id === threadId);
    if (thread && onPanToComment) {
      onPanToComment(thread.position.x, thread.position.y);
    }
  };

  const handlePinClick = (threadId: string) => {
    setActiveThreadId(threadId);
    setShowPanel(true);
  };

  const handleDeleteComment = (threadId: string, commentId: string) => {
    setThreads(threads.map(thread => {
      if (thread.id === threadId) {
        const updatedComments = thread.comments.filter(c => c.id !== commentId);
        if (updatedComments.length === 0) {
          return null;
        }
        return {
          ...thread,
          comments: updatedComments,
        };
      }
      return thread;
    }).filter(Boolean) as CommentThread[]);
  };

  const openThreadsCount = threads.filter(t => t.status === 'open').length;

  return (
    <>
      {/* Comment Mode Toggle Button - hide when externally controlled */}
      {!isCommentModeActive && (
        <div className="absolute top-4 right-4 z-40 flex items-center gap-2">
          <Button
            variant={commentMode ? 'default' : 'outline'}
            size="sm"
            onClick={() => setCommentMode(!commentMode)}
            className={commentMode 
              ? 'bg-orange-500 hover:bg-orange-600'
              : 'border-orange-300 text-orange-600 hover:bg-orange-50'
            }
          >
            <MessageCircle className="size-4 mr-2" />
            {commentMode ? 'Thoát chế độ bình luận' : 'Chế độ bình luận'}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPanel(!showPanel)}
            className="relative border-orange-300 text-orange-600 hover:bg-orange-50"
          >
            <MessageCircle className="size-4 mr-2" />
            Bình luận
            {openThreadsCount > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-orange-600 text-white rounded-full text-xs">
                {openThreadsCount}
              </span>
            )}
          </Button>
        </div>
      )}

      {/* Comments Panel Button - always show */}
      {isCommentModeActive && (
        <div className="absolute top-4 right-4 z-40">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowPanel(!showPanel)}
            className="relative border-orange-300 text-orange-600 hover:bg-orange-50"
          >
            <MessageCircle className="size-4 mr-2" />
            Bình luận
            {openThreadsCount > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-orange-600 text-white rounded-full text-xs">
                {openThreadsCount}
              </span>
            )}
          </Button>
        </div>
      )}

      {/* Comment Pins on Canvas */}
      {commentMode && (
        <div
          className="absolute inset-0 z-30"
          style={{ cursor: commentMode ? 'crosshair' : 'default' }}
          onClick={handleCanvasClick}
        >
          <TooltipProvider>
            {threads
              .filter(t => t.status === 'open')
              .map((thread, index) => (
                <Tooltip key={thread.id} delayDuration={300}>
                  <TooltipTrigger asChild>
                    <div onClick={(e) => {
                      e.stopPropagation();
                      handlePinClick(thread.id);
                    }}>
                      <CommentPin
                        thread={thread}
                        number={index + 1}
                        isActive={activeThreadId === thread.id}
                        onClick={() => handlePinClick(thread.id)}
                      />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="p-0 border-0 bg-transparent shadow-none">
                    <CommentTooltip thread={thread} />
                  </TooltipContent>
                </Tooltip>
              ))}
          </TooltipProvider>

          {/* New Comment Composer */}
          {newCommentPosition && (
            <div
              className="absolute bg-white rounded-xl shadow-2xl border-2 border-orange-300 p-4 w-96 z-50"
              style={{
                left: `${newCommentPosition.x + 20}px`,
                top: `${newCommentPosition.y}px`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-gray-900">Bình luận mới</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setNewCommentPosition(null)}
                >
                  <X className="size-4" />
                </Button>
              </div>
              <CommentComposer
                onSubmit={handleCreateThread}
                onCancel={() => setNewCommentPosition(null)}
                placeholder="Nhập bình luận của bạn..."
                teamMembers={teamMembers}
              />
            </div>
          )}
        </div>
      )}

      {/* Comments Panel */}
      {showPanel && (
        <div className="absolute top-0 right-0 h-full w-96 z-40 shadow-2xl">
          <CommentsPanel
            threads={threads}
            teamMembers={teamMembers}
            currentUserId={currentUserId}
            onClose={() => setShowPanel(false)}
            onThreadClick={handleThreadClick}
            onReply={handleReply}
            onResolve={handleResolve}
            onReopen={handleReopen}
            onDeleteComment={handleDeleteComment}
            activeThreadId={activeThreadId}
          />
        </div>
      )}
    </>
  );
}