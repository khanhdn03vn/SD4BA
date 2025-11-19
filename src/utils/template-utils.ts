import { Node, Edge } from 'reactflow';
import { BPMNTemplate, TemplateApplyOptions } from '../types/template';

/**
 * Apply template to canvas
 */
export function applyTemplate(
  template: BPMNTemplate,
  options: TemplateApplyOptions
): { nodes: Node[]; edges: Edge[] } {
  const { mode, variableValues, position } = options;

  let nodes = JSON.parse(JSON.stringify(template.nodes)) as Node[];
  let edges = JSON.parse(JSON.stringify(template.edges)) as Edge[];

  // Apply variable replacements
  if (variableValues) {
    nodes = applyVariableReplacements(nodes, template, variableValues);
  }

  // Adjust positions for merge mode
  if (mode === 'merge' && position) {
    const minX = Math.min(...nodes.map(n => n.position.x));
    const minY = Math.min(...nodes.map(n => n.position.y));
    
    nodes = nodes.map(node => ({
      ...node,
      position: {
        x: node.position.x - minX + position.x,
        y: node.position.y - minY + position.y,
      },
    }));
  }

  // Generate new IDs to avoid conflicts in merge mode
  if (mode === 'merge') {
    const { nodes: newNodes, edges: newEdges } = generateNewIds(nodes, edges);
    nodes = newNodes;
    edges = newEdges;
  }

  // Add default edge styling
  edges = edges.map(edge => ({
    ...edge,
    type: edge.type || 'smoothstep',
    animated: false,
    style: { stroke: '#64748b', strokeWidth: 2 },
    markerEnd: {
      type: 'arrowclosed',
      color: '#64748b',
      width: 20,
      height: 20,
    },
  }));

  return { nodes, edges };
}

/**
 * Apply variable replacements to nodes
 */
function applyVariableReplacements(
  nodes: Node[],
  template: BPMNTemplate,
  variableValues: Record<string, string>
): Node[] {
  return nodes.map(node => {
    let updatedNode = { ...node };
    
    // Find variables that affect this node
    template.variables.forEach(variable => {
      if (variable.nodeIds.includes(node.id) && variableValues[variable.id]) {
        const newValue = variableValues[variable.id];
        
        // Replace in label
        if (variable.type === 'label') {
          updatedNode.data = {
            ...updatedNode.data,
            label: updatedNode.data.label.replace(
              variable.defaultValue,
              newValue
            ),
          };
        } else if (variable.type === 'actor') {
          // Replace actor name in label
          updatedNode.data = {
            ...updatedNode.data,
            label: updatedNode.data.label.replace(
              variable.defaultValue,
              newValue
            ),
          };
        }
      }
    });
    
    return updatedNode;
  });
}

/**
 * Generate new IDs for nodes and edges to avoid conflicts
 */
function generateNewIds(nodes: Node[], edges: Edge[]): {
  nodes: Node[];
  edges: Edge[];
} {
  const timestamp = Date.now();
  const idMap = new Map<string, string>();

  // Generate new node IDs
  const newNodes = nodes.map((node, index) => {
    const newId = `${node.id}-${timestamp}-${index}`;
    idMap.set(node.id, newId);
    
    return {
      ...node,
      id: newId,
    };
  });

  // Update edge source/target with new IDs
  const newEdges = edges.map((edge, index) => ({
    ...edge,
    id: `${edge.id}-${timestamp}-${index}`,
    source: idMap.get(edge.source) || edge.source,
    target: idMap.get(edge.target) || edge.target,
  }));

  return { nodes: newNodes, edges: newEdges };
}

/**
 * Calculate bounding box of template
 */
export function getTemplateBounds(template: BPMNTemplate) {
  const nodes = template.nodes;
  
  if (nodes.length === 0) {
    return { width: 0, height: 0, minX: 0, minY: 0 };
  }

  const minX = Math.min(...nodes.map(n => n.position.x));
  const maxX = Math.max(...nodes.map(n => n.position.x + ((n.style?.width as number) || 100)));
  const minY = Math.min(...nodes.map(n => n.position.y));
  const maxY = Math.max(...nodes.map(n => n.position.y + ((n.style?.height as number) || 100)));

  return {
    width: maxX - minX,
    height: maxY - minY,
    minX,
    minY,
  };
}

/**
 * Get complexity badge color
 */
export function getComplexityColor(complexity: string): string {
  const colors = {
    simple: 'bg-green-100 text-green-700 border-green-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    complex: 'bg-red-100 text-red-700 border-red-200',
  };
  return colors[complexity as keyof typeof colors] || colors.simple;
}

/**
 * Get industry icon
 */
export function getIndustryIcon(industry: string): string {
  const icons: Record<string, string> = {
    ecommerce: '🛒',
    banking: '🏦',
    hr: '👥',
    healthcare: '🏥',
    insurance: '🛡️',
    logistics: '📦',
  };
  return icons[industry] || '📄';
}

/**
 * Get industry label
 */
export function getIndustryLabel(industry: string): string {
  const labels: Record<string, string> = {
    ecommerce: 'E-commerce',
    banking: 'Banking',
    hr: 'HR',
    healthcare: 'Healthcare',
    insurance: 'Insurance',
    logistics: 'Logistics',
  };
  return labels[industry] || industry;
}
