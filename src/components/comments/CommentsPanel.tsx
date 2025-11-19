import { useState } from 'react';
import { X, MessageCircle, CheckCircle, User } from 'lucide-react';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { CommentThread as CommentThreadType, TeamMember } from './types';
import { CommentThread } from './CommentThread';
import { ScrollArea } from '../ui/scroll-area';

interface CommentsPanelProps {
  threads: CommentThreadType[];
  teamMembers: TeamMember[];
  currentUserId: string;
  onClose: () => void;
  onThreadClick: (threadId: string) => void;
  onReply: (threadId: string, content: string, mentions: string[]) => void;
  onResolve: (threadId: string) => void;
  onReopen: (threadId: string) => void;
  onDeleteComment?: (threadId: string, commentId: string) => void;
  activeThreadId?: string;
}

export function CommentsPanel({
  threads,
  teamMembers,
  currentUserId,
  onClose,
  onThreadClick,
  onReply,
  onResolve,
  onReopen,
  onDeleteComment,
  activeThreadId,
}: CommentsPanelProps) {
  const [activeTab, setActiveTab] = useState<'open' | 'resolved'>('open');

  const openThreads = threads.filter(t => t.status === 'open');
  const resolvedThreads = threads.filter(t => t.status === 'resolved');

  const renderThreadItem = (thread: CommentThreadType) => {
    const firstComment = thread.comments[0];
    if (!firstComment) return null;

    const isActive = thread.id === activeThreadId;

    return (
      <div
        key={thread.id}
        className={`p-4 border-b border-gray-200 cursor-pointer transition-all hover:bg-gray-50 ${
          isActive ? 'bg-orange-50 border-l-4 border-l-orange-600 -ml-px' : ''
        }`}
        onClick={() => onThreadClick(thread.id)}
      >
        <div className="flex items-start gap-3">
          {firstComment.author.avatar ? (
            <img
              src={firstComment.author.avatar}
              alt={firstComment.author.name}
              className="size-9 rounded-full shrink-0"
            />
          ) : (
            <div className="size-9 rounded-full bg-orange-500 flex items-center justify-center shrink-0">
              <User className="size-4 text-white" />
            </div>
          )}

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-gray-900">{firstComment.author.name}</span>
              {thread.comments.length > 1 && (
                <Badge variant="outline" className="text-[10px] h-5 px-1.5">
                  {thread.comments.length}
                </Badge>
              )}
            </div>
            <p className="text-gray-600 line-clamp-2 mb-2 text-sm">
              {firstComment.content}
            </p>
            <div className="text-xs text-gray-400">
              {formatRelativeTime(thread.createdAt)}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const formatRelativeTime = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - new Date(date).getTime()) / 1000);
    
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
      });
    }
  };

  const renderThreadDetail = (thread: CommentThreadType) => {
    return (
      <div key={thread.id} className="p-4 border-b border-gray-200">
        <CommentThread
          comments={thread.comments}
          isResolved={thread.status === 'resolved'}
          onReply={(content, mentions) => onReply(thread.id, content, mentions)}
          onResolve={() => onResolve(thread.id)}
          onReopen={() => onReopen(thread.id)}
          onDelete={onDeleteComment ? (commentId) => onDeleteComment(thread.id, commentId) : undefined}
          teamMembers={teamMembers}
          currentUserId={currentUserId}
        />
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-white border-l border-gray-200">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between bg-orange-50">
        <div className="flex items-center gap-2">
          <MessageCircle className="size-5 text-orange-600" />
          <h3 className="text-gray-900">Bình luận</h3>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </div>

      {/* Stats */}
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-lg p-3 border border-orange-200">
            <div className="flex items-center gap-2 mb-1">
              <MessageCircle className="size-4 text-orange-600" />
              <span className="text-xs text-gray-600">Đang mở</span>
            </div>
            <div className="text-gray-900">{openThreads.length}</div>
          </div>
          <div className="bg-white rounded-lg p-3 border border-green-200">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="size-4 text-green-600" />
              <span className="text-xs text-gray-600">Đã giải quyết</span>
            </div>
            <div className="text-gray-900">{resolvedThreads.length}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'open' | 'resolved')} className="flex-1 flex flex-col">
        <TabsList className="px-4 pt-3 bg-white border-b border-gray-200 rounded-none w-full justify-start">
          <TabsTrigger
            value="open"
            className="data-[state=active]:bg-orange-50 data-[state=active]:text-orange-700"
          >
            <MessageCircle className="size-4 mr-2" />
            Đang mở ({openThreads.length})
          </TabsTrigger>
          <TabsTrigger
            value="resolved"
            className="data-[state=active]:bg-green-50 data-[state=active]:text-green-700"
          >
            <CheckCircle className="size-4 mr-2" />
            Đã giải quyết ({resolvedThreads.length})
          </TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1">
          <TabsContent value="open" className="mt-0">
            {openThreads.length === 0 ? (
              <div className="text-center py-12 px-4">
                <MessageCircle className="size-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Chưa có bình luận nào</p>
                <p className="text-xs text-gray-400 mt-1">
                  Bật chế độ bình luận và click vào canvas để bắt đầu
                </p>
              </div>
            ) : activeThreadId ? (
              // Show detail of active thread
              resolvedThreads.find(t => t.id === activeThreadId) || openThreads.map(renderThreadDetail)
            ) : (
              // Show list of threads
              openThreads.map(renderThreadItem)
            )}
          </TabsContent>

          <TabsContent value="resolved" className="mt-0">
            {resolvedThreads.length === 0 ? (
              <div className="text-center py-12 px-4">
                <CheckCircle className="size-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Chưa có bình luận nào được giải quyết</p>
              </div>
            ) : activeThreadId && resolvedThreads.find(t => t.id === activeThreadId) ? (
              // Show detail of active thread
              resolvedThreads.filter(t => t.id === activeThreadId).map(renderThreadDetail)
            ) : (
              // Show list of threads
              resolvedThreads.map(renderThreadItem)
            )}
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}