import { X, ArrowRight, Info } from 'lucide-react';
import { Button } from '../ui/button';
import ReactFlow, {
  Background,
  BackgroundVariant,
  NodeTypes,
  Controls,
} from 'reactflow';
import { DiagramVersion, VersionDiff } from '../../types/version-control';
import { BPMNStartNode } from '../editor/nodes/BPMNStartNode';
import { BPMNEndNode } from '../editor/nodes/BPMNEndNode';
import { BPMNUserTaskNode } from '../editor/nodes/BPMNUserTaskNode';
import { BPMNServiceTaskNode } from '../editor/nodes/BPMNServiceTaskNode';
import { BPMNGatewayNode } from '../editor/nodes/BPMNGatewayNode';
import { BPMNPoolNode } from '../editor/nodes/BPMNPoolNode';
import { BPMNLaneNode } from '../editor/nodes/BPMNLaneNode';

const nodeTypes: NodeTypes = {
  pool: BPMNPoolNode,
  lane: BPMNLaneNode,
  startEvent: BPMNStartNode,
  endEvent: BPMNEndNode,
  userTask: BPMNUserTaskNode,
  serviceTask: BPMNServiceTaskNode,
  exclusiveGateway: BPMNGatewayNode,
  parallelGateway: BPMNGatewayNode,
};

interface VersionCompareViewProps {
  versionA: DiagramVersion;
  versionB: DiagramVersion;
  diff: VersionDiff;
  onClose: () => void;
}

export function VersionCompareView({
  versionA,
  versionB,
  diff,
  onClose,
}: VersionCompareViewProps) {
  // Apply diff styling to nodes
  const getNodeStyle = (nodeId: string, isVersionB: boolean) => {
    // Check if added
    if (isVersionB && diff.added.nodes.find(n => n.id === nodeId)) {
      return {
        border: '3px solid #22c55e',
        backgroundColor: '#f0fdf4',
        boxShadow: '0 0 20px rgba(34, 197, 94, 0.3)',
      };
    }

    // Check if removed
    if (!isVersionB && diff.removed.nodes.find(n => n.id === nodeId)) {
      return {
        border: '3px solid #ef4444',
        backgroundColor: '#fef2f2',
        boxShadow: '0 0 20px rgba(239, 68, 68, 0.3)',
        opacity: 0.7,
      };
    }

    // Check if modified
    if (diff.modified.nodes.find(n => n.node.id === nodeId)) {
      return {
        border: '3px solid #f59e0b',
        backgroundColor: '#fffbeb',
        boxShadow: '0 0 20px rgba(245, 158, 11, 0.3)',
      };
    }

    return {
      opacity: 0.5,
    };
  };

  const nodesA = versionA.snapshot.nodes.map(node => ({
    ...node,
    style: {
      ...node.style,
      ...getNodeStyle(node.id, false),
    },
  }));

  const nodesB = versionB.snapshot.nodes.map(node => ({
    ...node,
    style: {
      ...node.style,
      ...getNodeStyle(node.id, true),
    },
  }));

  const totalChanges = 
    diff.added.nodes.length + 
    diff.removed.nodes.length + 
    diff.modified.nodes.length +
    diff.added.edges.length +
    diff.removed.edges.length;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={onClose} />

      {/* Compare View */}
      <div className="fixed inset-4 z-50 bg-white rounded-2xl shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-br from-blue-50 to-purple-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-gray-900 mb-1">So sánh phiên bản</h2>
              <div className="flex items-center gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1 bg-white border border-gray-300 rounded-lg font-mono">
                    v{versionA.version}
                  </div>
                  {versionA.tag && (
                    <span className="text-gray-600">{versionA.tag}</span>
                  )}
                </div>
                <ArrowRight className="size-4 text-gray-400" />
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1 bg-white border border-gray-300 rounded-lg font-mono">
                    v{versionB.version}
                  </div>
                  {versionB.tag && (
                    <span className="text-gray-600">{versionB.tag}</span>
                  )}
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="hover:bg-white/50"
            >
              <X className="size-5" />
            </Button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm">
            <Info className="size-4 text-blue-600" />
            <span className="text-gray-700">{totalChanges} thay đổi</span>
          </div>
          
          {diff.added.nodes.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="size-3 rounded-full bg-green-500"></div>
              <span className="text-sm text-gray-700">
                <strong className="text-green-700">+{diff.added.nodes.length}</strong> Đã thêm
              </span>
            </div>
          )}

          {diff.removed.nodes.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="size-3 rounded-full bg-red-500"></div>
              <span className="text-sm text-gray-700">
                <strong className="text-red-700">-{diff.removed.nodes.length}</strong> Đã xóa
              </span>
            </div>
          )}

          {diff.modified.nodes.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="size-3 rounded-full bg-yellow-500"></div>
              <span className="text-sm text-gray-700">
                <strong className="text-yellow-700">~{diff.modified.nodes.length}</strong> Đã sửa
              </span>
            </div>
          )}
        </div>

        {/* Side-by-side Canvas */}
        <div className="flex-1 flex overflow-hidden">
          {/* Version A */}
          <div className="flex-1 border-r border-gray-200 relative">
            <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl border border-gray-200 shadow-lg">
              <div className="text-sm text-gray-500">Phiên bản cũ</div>
              <div className="font-mono text-gray-900">v{versionA.version}</div>
            </div>
            <ReactFlow
              nodes={nodesA}
              edges={versionA.snapshot.edges}
              nodeTypes={nodeTypes}
              fitView
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              panOnScroll={false}
              zoomOnScroll={false}
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={15}
                size={1}
                color="#d1d5db"
              />
              <Controls className="!bg-white/90 !backdrop-blur-xl !border-gray-200 !shadow-lg !rounded-xl" />
            </ReactFlow>
          </div>

          {/* Version B */}
          <div className="flex-1 relative">
            <div className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl border border-gray-200 shadow-lg">
              <div className="text-sm text-gray-500">Phiên bản mới</div>
              <div className="font-mono text-gray-900">v{versionB.version}</div>
            </div>
            <ReactFlow
              nodes={nodesB}
              edges={versionB.snapshot.edges}
              nodeTypes={nodeTypes}
              fitView
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              panOnScroll={false}
              zoomOnScroll={false}
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={15}
                size={1}
                color="#d1d5db"
              />
              <Controls className="!bg-white/90 !backdrop-blur-xl !border-gray-200 !shadow-lg !rounded-xl" />
            </ReactFlow>
          </div>
        </div>

        {/* Change Details Panel */}
        <div className="h-48 border-t border-gray-200 bg-gray-50 overflow-y-auto">
          <div className="p-6">
            <h3 className="text-gray-900 mb-4">Chi tiết thay đổi</h3>
            <div className="space-y-3">
              {/* Added nodes */}
              {diff.added.nodes.map(node => (
                <div key={node.id} className="flex items-start gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="size-6 rounded-md bg-green-500 flex items-center justify-center text-white text-sm">+</div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-green-900">Đã thêm: {node.data.label}</div>
                    <div className="text-xs text-green-700">Loại: {node.type}</div>
                  </div>
                </div>
              ))}

              {/* Removed nodes */}
              {diff.removed.nodes.map(node => (
                <div key={node.id} className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="size-6 rounded-md bg-red-500 flex items-center justify-center text-white text-sm">-</div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-red-900">Đã xóa: {node.data.label}</div>
                    <div className="text-xs text-red-700">Loại: {node.type}</div>
                  </div>
                </div>
              ))}

              {/* Modified nodes */}
              {diff.modified.nodes.map(({ node, changes }) => (
                <div key={node.id} className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="size-6 rounded-md bg-yellow-500 flex items-center justify-center text-white text-sm">~</div>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-yellow-900">Đã sửa: {node.data.label}</div>
                    <div className="mt-1 space-y-1">
                      {changes.map((change, idx) => (
                        <div key={idx} className="text-xs text-yellow-700">
                          <strong>{change.field}:</strong> {change.oldValue} → {change.newValue}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
