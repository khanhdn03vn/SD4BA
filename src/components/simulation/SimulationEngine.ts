import { Node, Edge } from 'reactflow';

export interface SimulationStep {
  nodeId: string;
  nodeName: string;
  nodeType: string;
  description?: string;
  executionTime: number;
}

export interface SimulationPath {
  steps: SimulationStep[];
  edges: string[]; // Edge IDs in order
}

export class SimulationEngine {
  private nodes: Node[];
  private edges: Edge[];

  constructor(nodes: Node[], edges: Edge[]) {
    this.nodes = nodes;
    this.edges = edges;
  }

  /**
   * Find the main execution path from Start Event to End Event
   * Returns ordered list of steps
   */
  public generateExecutionPath(): SimulationPath {
    const steps: SimulationStep[] = [];
    const edgeIds: string[] = [];
    
    // Find start event
    const startNode = this.nodes.find(n => n.type === 'startEvent');
    if (!startNode) {
      console.warn('No start event found');
      return { steps, edges: edgeIds };
    }

    // Traverse the flow
    let currentNodeId = startNode.id;
    const visited = new Set<string>();

    while (currentNodeId) {
      // Prevent infinite loops
      if (visited.has(currentNodeId)) {
        break;
      }
      visited.add(currentNodeId);

      const currentNode = this.nodes.find(n => n.id === currentNodeId);
      if (!currentNode) break;

      // Add to path
      const step: SimulationStep = {
        nodeId: currentNode.id,
        nodeName: currentNode.data.label || this.getDefaultName(currentNode.type),
        nodeType: currentNode.type || 'unknown',
        description: currentNode.data.simulation?.description || this.getDefaultDescription(currentNode),
        executionTime: currentNode.data.simulation?.executionTime || this.getDefaultExecutionTime(currentNode.type),
      };
      steps.push(step);

      // End event - stop
      if (currentNode.type === 'endEvent') {
        break;
      }

      // Find next node
      const outgoingEdge = this.edges.find(e => e.source === currentNodeId);
      if (!outgoingEdge) {
        break; // No outgoing edge
      }

      edgeIds.push(outgoingEdge.id);
      currentNodeId = outgoingEdge.target;
    }

    return { steps, edges: edgeIds };
  }

  /**
   * Get default execution time based on node type
   */
  private getDefaultExecutionTime(nodeType?: string): number {
    const timings: Record<string, number> = {
      startEvent: 1000,
      endEvent: 1000,
      task: 2500,
      userTask: 3000,
      serviceTask: 2000,
      gateway: 1500,
      exclusiveGateway: 1500,
      parallelGateway: 1500,
      default: 2000,
    };

    return timings[nodeType || 'default'] || timings.default;
  }

  /**
   * Get default name for node type
   */
  private getDefaultName(nodeType?: string): string {
    const names: Record<string, string> = {
      startEvent: 'Bắt đầu',
      endEvent: 'Kết thúc',
      task: 'Tác vụ',
      userTask: 'Tác vụ người dùng',
      serviceTask: 'Tác vụ hệ thống',
      gateway: 'Điều kiện',
      exclusiveGateway: 'Rẽ nhánh',
      parallelGateway: 'Xử lý song song',
    };

    return names[nodeType || 'task'] || 'Bước';
  }

  /**
   * Get default description based on node
   */
  private getDefaultDescription(node: Node): string {
    const type = node.type || 'task';
    const label = node.data.label || '';

    if (label) {
      return `Đang thực hiện: ${label}`;
    }

    const descriptions: Record<string, string> = {
      startEvent: 'Bắt đầu quy trình nghiệp vụ',
      endEvent: 'Kết thúc quy trình nghiệp vụ',
      task: 'Thực hiện tác vụ',
      userTask: 'Người dùng thực hiện thao tác',
      serviceTask: 'Hệ thống tự động xử lý',
      gateway: 'Kiểm tra điều kiện',
      exclusiveGateway: 'Lựa chọn một trong các nhánh',
      parallelGateway: 'Thực hiện đồng thời nhiều nhánh',
    };

    return descriptions[type] || 'Đang xử lý...';
  }

  /**
   * Find all possible paths (for future enhancement - multiple scenarios)
   */
  public findAllPaths(): SimulationPath[] {
    // TODO: Implement DFS to find all possible execution paths
    // Useful for gateways with multiple branches
    return [this.generateExecutionPath()];
  }
}
