import { NodeSuggestion } from './QuickConnectPanel';

/**
 * Get smart suggestions based on current node type
 */
export function getNodeSuggestions(nodeType: string): NodeSuggestion[] {
  const allSuggestions: Record<string, NodeSuggestion[]> = {
    startEvent: [
      {
        type: 'userTask',
        label: 'User Task',
        icon: '👤',
        description: 'Tác vụ do người dùng thực hiện',
        color: '#3b82f6',
      },
      {
        type: 'serviceTask',
        label: 'Service Task',
        icon: '⚙️',
        description: 'Tác vụ tự động của hệ thống',
        color: '#8b5cf6',
      },
      {
        type: 'exclusiveGateway',
        label: 'XOR Gateway',
        icon: '◆',
        description: 'Rẽ nhánh theo điều kiện',
        color: '#f59e0b',
      },
    ],
    userTask: [
      {
        type: 'userTask',
        label: 'User Task',
        icon: '👤',
        description: 'Tác vụ tiếp theo của người dùng',
        color: '#3b82f6',
      },
      {
        type: 'serviceTask',
        label: 'Service Task',
        icon: '⚙️',
        description: 'Xử lý tự động',
        color: '#8b5cf6',
      },
      {
        type: 'exclusiveGateway',
        label: 'XOR Gateway',
        icon: '◆',
        description: 'Kiểm tra điều kiện rẽ nhánh',
        color: '#f59e0b',
      },
      {
        type: 'parallelGateway',
        label: 'AND Gateway',
        icon: '✚',
        description: 'Thực hiện song song nhiều nhánh',
        color: '#f59e0b',
      },
      {
        type: 'endEvent',
        label: 'Kết thúc',
        icon: '⬤',
        description: 'Kết thúc quy trình',
        color: '#ef4444',
      },
    ],
    serviceTask: [
      {
        type: 'userTask',
        label: 'User Task',
        icon: '👤',
        description: 'Chuyển sang tác vụ người dùng',
        color: '#3b82f6',
      },
      {
        type: 'serviceTask',
        label: 'Service Task',
        icon: '⚙️',
        description: 'Xử lý tự động tiếp theo',
        color: '#8b5cf6',
      },
      {
        type: 'exclusiveGateway',
        label: 'XOR Gateway',
        icon: '◆',
        description: 'Kiểm tra kết quả xử lý',
        color: '#f59e0b',
      },
      {
        type: 'endEvent',
        label: 'Kết thúc',
        icon: '⬤',
        description: 'Hoàn thành quy trình',
        color: '#ef4444',
      },
    ],
    exclusiveGateway: [
      {
        type: 'userTask',
        label: 'User Task',
        icon: '👤',
        description: 'Nhánh tác vụ người dùng',
        color: '#3b82f6',
      },
      {
        type: 'serviceTask',
        label: 'Service Task',
        icon: '⚙️',
        description: 'Nhánh xử lý tự động',
        color: '#8b5cf6',
      },
      {
        type: 'exclusiveGateway',
        label: 'XOR Gateway',
        icon: '◆',
        description: 'Điều kiện lồng nhau',
        color: '#f59e0b',
      },
      {
        type: 'endEvent',
        label: 'Kết thúc',
        icon: '⬤',
        description: 'Kết thúc một nhánh',
        color: '#ef4444',
      },
    ],
    parallelGateway: [
      {
        type: 'userTask',
        label: 'User Task',
        icon: '👤',
        description: 'Nhánh song song - User',
        color: '#3b82f6',
      },
      {
        type: 'serviceTask',
        label: 'Service Task',
        icon: '⚙️',
        description: 'Nhánh song song - Service',
        color: '#8b5cf6',
      },
      {
        type: 'parallelGateway',
        label: 'AND Gateway',
        icon: '✚',
        description: 'Đồng bộ các nhánh song song',
        color: '#f59e0b',
      },
    ],
    pool: [
      {
        type: 'lane',
        label: 'Lane',
        icon: '〰',
        description: 'Thêm làn (Lane) vào Pool',
        color: '#fb923c',
      },
    ],
    lane: [
      {
        type: 'startEvent',
        label: 'Bắt đầu',
        icon: '○',
        description: 'Điểm bắt đầu quy trình',
        color: '#22c55e',
      },
      {
        type: 'userTask',
        label: 'User Task',
        icon: '👤',
        description: 'Tác vụ trong Lane này',
        color: '#3b82f6',
      },
      {
        type: 'serviceTask',
        label: 'Service Task',
        icon: '⚙️',
        description: 'Service trong Lane này',
        color: '#8b5cf6',
      },
    ],
  };

  return allSuggestions[nodeType] || [];
}

/**
 * Calculate smart position for new node
 */
export function calculateNewNodePosition(
  sourceNode: { position: { x: number; y: number }; style?: { width?: number; height?: number } },
  nodeType: string,
  existingNodes: any[],
): { x: number; y: number } {
  const sourceWidth = (sourceNode.style?.width as number) || 100;
  const sourceHeight = (sourceNode.style?.height as number) || 100;
  
  // Default horizontal spacing
  const horizontalSpacing = 150;
  
  // Base position: to the right of source node
  let newX = sourceNode.position.x + sourceWidth + horizontalSpacing;
  let newY = sourceNode.position.y;

  // For gateways creating multiple branches, offset vertically
  if (nodeType === 'exclusiveGateway' || nodeType === 'parallelGateway') {
    // Check how many nodes are already connected from this source
    const connectedCount = existingNodes.filter(
      n => n.position.x > sourceNode.position.x + sourceWidth
    ).length;
    
    if (connectedCount > 0) {
      newY += (connectedCount * 120); // Offset each new branch
    }
  }

  // Avoid overlap with existing nodes
  const hasOverlap = (x: number, y: number) => {
    return existingNodes.some(node => {
      const nodeWidth = (node.style?.width as number) || 100;
      const nodeHeight = (node.style?.height as number) || 100;
      
      return (
        Math.abs(node.position.x - x) < nodeWidth &&
        Math.abs(node.position.y - y) < nodeHeight
      );
    });
  };

  // If overlap detected, try positions below
  let attempts = 0;
  while (hasOverlap(newX, newY) && attempts < 10) {
    newY += 120;
    attempts++;
  }

  return { x: newX, y: newY };
}

/**
 * Get default size for node type
 */
export function getDefaultNodeSize(nodeType: string): { width: number; height: number } {
  const sizes: Record<string, { width: number; height: number }> = {
    pool: { width: 600, height: 300 },
    lane: { width: 500, height: 200 },
    userTask: { width: 180, height: 100 },
    serviceTask: { width: 180, height: 100 },
    startEvent: { width: 60, height: 60 },
    endEvent: { width: 60, height: 60 },
    exclusiveGateway: { width: 80, height: 80 },
    parallelGateway: { width: 80, height: 80 },
  };

  return sizes[nodeType] || { width: 100, height: 100 };
}

/**
 * Get default label for node type
 */
export function getDefaultNodeLabel(nodeType: string): string {
  const labels: Record<string, string> = {
    pool: 'Pool',
    lane: 'Lane',
    startEvent: 'Bắt đầu',
    endEvent: 'Kết thúc',
    userTask: 'User Task',
    serviceTask: 'Service Task',
    exclusiveGateway: 'XOR Gateway',
    parallelGateway: 'AND Gateway',
  };

  return labels[nodeType] || 'Node';
}
