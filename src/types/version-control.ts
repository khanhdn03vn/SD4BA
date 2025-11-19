import { Node, Edge } from 'reactflow';

export interface DiagramVersion {
  id: string;
  diagramId: string;
  version: string;
  tag?: string;
  description?: string;
  timestamp: Date;
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
  snapshot: {
    nodes: Node[];
    edges: Edge[];
  };
  changes: ChangeLog[];
  isAutoSaved: boolean;
}

export type ChangeType = 
  | 'node_added' 
  | 'node_removed' 
  | 'node_modified' 
  | 'edge_added' 
  | 'edge_removed' 
  | 'edge_modified';

export interface ChangeLog {
  id: string;
  type: ChangeType;
  target: {
    id: string;
    type: string;
    label: string;
  };
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  timestamp: Date;
  author: {
    id: string;
    name: string;
  };
}

export interface VersionDiff {
  added: {
    nodes: Node[];
    edges: Edge[];
  };
  removed: {
    nodes: Node[];
    edges: Edge[];
  };
  modified: {
    nodes: Array<{
      node: Node;
      changes: Array<{
        field: string;
        oldValue: any;
        newValue: any;
      }>;
    }>;
    edges: Array<{
      edge: Edge;
      changes: Array<{
        field: string;
        oldValue: any;
        newValue: any;
      }>;
    }>;
  };
}

export interface VersionCompareState {
  isComparing: boolean;
  versionA: DiagramVersion | null;
  versionB: DiagramVersion | null;
  diff: VersionDiff | null;
}
