import { useEffect, useState } from 'react';
import { TeamMember } from './types';
import { User } from 'lucide-react';

interface MentionDropdownProps {
  members: TeamMember[];
  query: string;
  onSelect: (member: TeamMember) => void;
  onClose: () => void;
}

export function MentionDropdown({ members, query, onSelect, onClose }: MentionDropdownProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(query.toLowerCase()) ||
    member.email.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredMembers.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' && filteredMembers[selectedIndex]) {
        e.preventDefault();
        onSelect(filteredMembers[selectedIndex]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredMembers, selectedIndex, onSelect, onClose]);

  if (filteredMembers.length === 0) {
    return null;
  }

  return (
    <div className="absolute bottom-full left-0 mb-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden z-50">
      <div className="py-1 max-h-48 overflow-y-auto">
        {filteredMembers.map((member, index) => (
          <button
            key={member.id}
            onClick={() => onSelect(member)}
            className={`w-full px-3 py-2 flex items-center gap-3 hover:bg-orange-50 transition-colors ${
              index === selectedIndex ? 'bg-orange-50' : ''
            }`}
          >
            {member.avatar ? (
              <img src={member.avatar} alt={member.name} className="size-8 rounded-full" />
            ) : (
              <div className="size-8 rounded-full bg-orange-500 flex items-center justify-center">
                <User className="size-4 text-white" />
              </div>
            )}
            <div className="flex-1 text-left">
              <div className="text-gray-900">{member.name}</div>
              <div className="text-xs text-gray-500">{member.role}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}