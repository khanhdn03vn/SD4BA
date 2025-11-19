import { Node, Edge } from 'reactflow';
import { DiagramVersion, VersionDiff, ChangeLog, ChangeType } from '../types/version-control';

/**
 * Generate version number based on existing versions
 */
export function generateVersionNumber(existingVersions: DiagramVersion[]): string {
  if (existingVersions.length === 0) {
    return '1.0.0';
  }

  const latestVersion = existingVersions[existingVersions.length - 1];
  const [major, minor, patch] = latestVersion.version.split('.').map(Number);

  // Auto-save: increment patch
  return `${major}.${minor}.${patch + 1}`;
}

/**
 * Generate manual version number (increment minor version)
 */
export function generateManualVersionNumber(existingVersions: DiagramVersion[]): string {
  if (existingVersions.length === 0) {
    return '1.0.0';
  }

  const latestVersion = existingVersions[existingVersions.length - 1];
  const [major, minor] = latestVersion.version.split('.').map(Number);

  return `${major}.${minor + 1}.0`;
}

/**
 * Compare two diagram versions and calculate diff
 */
export function calculateVersionDiff(
  versionA: DiagramVersion,
  versionB: DiagramVersion,
): VersionDiff {
  const nodesA = versionA.snapshot.nodes;
  const nodesB = versionB.snapshot.nodes;
  const edgesA = versionA.snapshot.edges;
  const edgesB = versionB.snapshot.edges;

  // Find added nodes
  const addedNodes = nodesB.filter(
    nodeB => !nodesA.find(nodeA => nodeA.id === nodeB.id)
  );

  // Find removed nodes
  const removedNodes = nodesA.filter(
    nodeA => !nodesB.find(nodeB => nodeB.id === nodeA.id)
  );

  // Find modified nodes
  const modifiedNodes = nodesB
    .filter(nodeB => {
      const nodeA = nodesA.find(n => n.id === nodeB.id);
      return nodeA && !areNodesEqual(nodeA, nodeB);
    })
    .map(nodeB => {
      const nodeA = nodesA.find(n => n.id === nodeB.id)!;
      return {
        node: nodeB,
        changes: getNodeChanges(nodeA, nodeB),
      };
    });

  // Find added edges
  const addedEdges = edgesB.filter(
    edgeB => !edgesA.find(edgeA => edgeA.id === edgeB.id)
  );

  // Find removed edges
  const removedEdges = edgesA.filter(
    edgeA => !edgesB.find(edgeB => edgeB.id === edgeA.id)
  );

  // Find modified edges
  const modifiedEdges = edgesB
    .filter(edgeB => {
      const edgeA = edgesA.find(e => e.id === edgeB.id);
      return edgeA && !areEdgesEqual(edgeA, edgeB);
    })
    .map(edgeB => {
      const edgeA = edgesA.find(e => e.id === edgeB.id)!;
      return {
        edge: edgeB,
        changes: getEdgeChanges(edgeA, edgeB),
      };
    });

  return {
    added: {
      nodes: addedNodes,
      edges: addedEdges,
    },
    removed: {
      nodes: removedNodes,
      edges: removedEdges,
    },
    modified: {
      nodes: modifiedNodes,
      edges: modifiedEdges,
    },
  };
}

/**
 * Check if two nodes are equal
 */
function areNodesEqual(nodeA: Node, nodeB: Node): boolean {
  return (
    nodeA.type === nodeB.type &&
    nodeA.data.label === nodeB.data.label &&
    nodeA.position.x === nodeB.position.x &&
    nodeA.position.y === nodeB.position.y &&
    JSON.stringify(nodeA.style) === JSON.stringify(nodeB.style)
  );
}

/**
 * Check if two edges are equal
 */
function areEdgesEqual(edgeA: Edge, edgeB: Edge): boolean {
  return (
    edgeA.source === edgeB.source &&
    edgeA.target === edgeB.target &&
    edgeA.type === edgeB.type
  );
}

/**
 * Get specific changes between two nodes
 */
function getNodeChanges(nodeA: Node, nodeB: Node) {
  const changes: Array<{ field: string; oldValue: any; newValue: any }> = [];

  if (nodeA.data.label !== nodeB.data.label) {
    changes.push({
      field: 'label',
      oldValue: nodeA.data.label,
      newValue: nodeB.data.label,
    });
  }

  if (nodeA.type !== nodeB.type) {
    changes.push({
      field: 'type',
      oldValue: nodeA.type,
      newValue: nodeB.type,
    });
  }

  if (nodeA.position.x !== nodeB.position.x || nodeA.position.y !== nodeB.position.y) {
    changes.push({
      field: 'position',
      oldValue: `(${nodeA.position.x}, ${nodeA.position.y})`,
      newValue: `(${nodeB.position.x}, ${nodeB.position.y})`,
    });
  }

  const widthA = (nodeA.style?.width as number) || 0;
  const widthB = (nodeB.style?.width as number) || 0;
  const heightA = (nodeA.style?.height as number) || 0;
  const heightB = (nodeB.style?.height as number) || 0;

  if (widthA !== widthB || heightA !== heightB) {
    changes.push({
      field: 'size',
      oldValue: `${widthA}×${heightA}`,
      newValue: `${widthB}×${heightB}`,
    });
  }

  return changes;
}

/**
 * Get specific changes between two edges
 */
function getEdgeChanges(edgeA: Edge, edgeB: Edge) {
  const changes: Array<{ field: string; oldValue: any; newValue: any }> = [];

  if (edgeA.source !== edgeB.source) {
    changes.push({
      field: 'source',
      oldValue: edgeA.source,
      newValue: edgeB.source,
    });
  }

  if (edgeA.target !== edgeB.target) {
    changes.push({
      field: 'target',
      oldValue: edgeA.target,
      newValue: edgeB.target,
    });
  }

  if (edgeA.type !== edgeB.type) {
    changes.push({
      field: 'type',
      oldValue: edgeA.type,
      newValue: edgeB.type,
    });
  }

  return changes;
}

/**
 * Generate change logs from diff
 */
export function generateChangeLogs(
  diff: VersionDiff,
  author: { id: string; name: string },
): ChangeLog[] {
  const changeLogs: ChangeLog[] = [];
  const timestamp = new Date();

  // Added nodes
  diff.added.nodes.forEach(node => {
    changeLogs.push({
      id: `change-${Date.now()}-${Math.random()}`,
      type: 'node_added',
      target: {
        id: node.id,
        type: node.type || 'node',
        label: node.data.label || 'Untitled',
      },
      timestamp,
      author,
    });
  });

  // Removed nodes
  diff.removed.nodes.forEach(node => {
    changeLogs.push({
      id: `change-${Date.now()}-${Math.random()}`,
      type: 'node_removed',
      target: {
        id: node.id,
        type: node.type || 'node',
        label: node.data.label || 'Untitled',
      },
      timestamp,
      author,
    });
  });

  // Modified nodes
  diff.modified.nodes.forEach(({ node, changes }) => {
    changeLogs.push({
      id: `change-${Date.now()}-${Math.random()}`,
      type: 'node_modified',
      target: {
        id: node.id,
        type: node.type || 'node',
        label: node.data.label || 'Untitled',
      },
      changes,
      timestamp,
      author,
    });
  });

  // Added edges
  diff.added.edges.forEach(edge => {
    changeLogs.push({
      id: `change-${Date.now()}-${Math.random()}`,
      type: 'edge_added',
      target: {
        id: edge.id,
        type: 'edge',
        label: `${edge.source} → ${edge.target}`,
      },
      timestamp,
      author,
    });
  });

  // Removed edges
  diff.removed.edges.forEach(edge => {
    changeLogs.push({
      id: `change-${Date.now()}-${Math.random()}`,
      type: 'edge_removed',
      target: {
        id: edge.id,
        type: 'edge',
        label: `${edge.source} → ${edge.target}`,
      },
      timestamp,
      author,
    });
  });

  return changeLogs;
}

/**
 * Format time ago
 */
export function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Vừa xong';
  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHours < 24) return `${diffHours} giờ trước`;
  if (diffDays < 7) return `${diffDays} ngày trước`;
  
  return new Date(date).toLocaleDateString('vi-VN');
}

/**
 * Get change type icon
 */
export function getChangeTypeIcon(type: ChangeType): string {
  const icons: Record<ChangeType, string> = {
    node_added: '➕',
    node_removed: '➖',
    node_modified: '✏️',
    edge_added: '🔗',
    edge_removed: '🔓',
    edge_modified: '🔄',
  };
  return icons[type] || '•';
}

/**
 * Get change type color
 */
export function getChangeTypeColor(type: ChangeType): string {
  const colors: Record<ChangeType, string> = {
    node_added: 'text-green-600',
    node_removed: 'text-red-600',
    node_modified: 'text-yellow-600',
    edge_added: 'text-blue-600',
    edge_removed: 'text-red-600',
    edge_modified: 'text-purple-600',
  };
  return colors[type] || 'text-gray-600';
}

/**
 * Get change type label
 */
export function getChangeTypeLabel(type: ChangeType): string {
  const labels: Record<ChangeType, string> = {
    node_added: 'Đã thêm',
    node_removed: 'Đã xóa',
    node_modified: 'Đã sửa',
    edge_added: 'Đã kết nối',
    edge_removed: 'Đã hủy kết nối',
    edge_modified: 'Đã sửa kết nối',
  };
  return labels[type] || 'Đã thay đổi';
}
