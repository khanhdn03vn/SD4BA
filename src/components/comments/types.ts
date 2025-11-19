export interface Comment {
  id: string;
  threadId: string;
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
  content: string;
  mentions: string[]; // user IDs mentioned in the comment
  createdAt: Date;
  updatedAt?: Date;
  isEdited: boolean;
}

export interface CommentThread {
  id: string;
  diagramId: string;
  position: { x: number; y: number }; // Position on canvas
  nodeId?: string; // Optional: if attached to a specific node
  comments: Comment[];
  status: 'open' | 'resolved';
  createdBy: string;
  createdAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
}
