import { useState, useRef, useEffect } from 'react';
import { Send, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { TeamMember } from './types';
import { MentionDropdown } from './MentionDropdown';

interface CommentComposerProps {
  onSubmit: (content: string, mentions: string[]) => void;
  onCancel?: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  teamMembers: TeamMember[];
}

export function CommentComposer({
  onSubmit,
  onCancel,
  placeholder = 'Viết bình luận...',
  autoFocus = true,
  teamMembers,
}: CommentComposerProps) {
  const [content, setContent] = useState('');
  const [mentions, setMentions] = useState<string[]>([]);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;
    
    setContent(value);
    setCursorPosition(cursorPos);

    // Check for @ mention trigger
    const textBeforeCursor = value.substring(0, cursorPos);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    
    if (lastAtIndex !== -1) {
      const textAfterAt = textBeforeCursor.substring(lastAtIndex + 1);
      if (!textAfterAt.includes(' ')) {
        setShowMentions(true);
        setMentionQuery(textAfterAt);
      } else {
        setShowMentions(false);
      }
    } else {
      setShowMentions(false);
    }
  };

  const handleMentionSelect = (member: TeamMember) => {
    const textBeforeCursor = content.substring(0, cursorPosition);
    const lastAtIndex = textBeforeCursor.lastIndexOf('@');
    const textBeforeAt = content.substring(0, lastAtIndex);
    const textAfterCursor = content.substring(cursorPosition);
    
    const newContent = `${textBeforeAt}@${member.name} ${textAfterCursor}`;
    setContent(newContent);
    
    if (!mentions.includes(member.id)) {
      setMentions([...mentions, member.id]);
    }
    
    setShowMentions(false);
    textareaRef.current?.focus();
  };

  const handleSubmit = () => {
    if (content.trim()) {
      onSubmit(content.trim(), mentions);
      setContent('');
      setMentions([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="relative">
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <Textarea
          ref={textareaRef}
          value={content}
          onChange={handleContentChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoFocus={autoFocus}
          rows={3}
          className="border-0 focus-visible:ring-0 resize-none"
        />
        
        {showMentions && (
          <MentionDropdown
            members={teamMembers}
            query={mentionQuery}
            onSelect={handleMentionSelect}
            onClose={() => setShowMentions(false)}
          />
        )}

        <div className="flex items-center justify-between px-3 py-2 border-t border-gray-100 bg-gray-50">
          <div className="text-xs text-gray-500">
            Nhấn Cmd/Ctrl + Enter để gửi
          </div>
          <div className="flex items-center gap-2">
            {onCancel && (
              <Button variant="ghost" size="sm" onClick={onCancel}>
                <X className="size-4 mr-1" />
                Hủy
              </Button>
            )}
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={!content.trim()}
              className="bg-orange-500 hover:bg-orange-600"
            >
              <Send className="size-4 mr-1" />
              Gửi
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}