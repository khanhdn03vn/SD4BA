import { Node, Edge } from 'reactflow';

export type TemplateIndustry = 
  | 'ecommerce' 
  | 'banking' 
  | 'hr' 
  | 'healthcare' 
  | 'insurance' 
  | 'logistics';

export type TemplateComplexity = 'simple' | 'medium' | 'complex';

export interface TemplateVariable {
  id: string;
  name: string;
  type: 'actor' | 'label' | 'condition';
  defaultValue: string;
  description: string;
  nodeIds: string[]; // Which nodes use this variable
}

export interface BPMNTemplate {
  id: string;
  name: string;
  description: string;
  industry: TemplateIndustry;
  category: string;
  tags: string[];
  complexity: TemplateComplexity;
  nodes: Node[];
  edges: Edge[];
  variables: TemplateVariable[];
  usageCount?: number;
  author?: string;
  thumbnail?: string;
}

export interface TemplateApplyOptions {
  mode: 'replace' | 'merge';
  variableValues?: Record<string, string>; // variable id -> new value
  position?: { x: number; y: number }; // For merge mode
}
