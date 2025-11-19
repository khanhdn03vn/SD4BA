import { X, Download, Info } from 'lucide-react';
import { Button } from '../ui/button';
import ReactFlow, {
  Background,
  BackgroundVariant,
  NodeTypes,
  Controls,
} from 'reactflow';
import { BPMNTemplate } from '../../types/template';
import { BPMNStartNode } from '../editor/nodes/BPMNStartNode';
import { BPMNEndNode } from '../editor/nodes/BPMNEndNode';
import { BPMNUserTaskNode } from '../editor/nodes/BPMNUserTaskNode';
import { BPMNServiceTaskNode } from '../editor/nodes/BPMNServiceTaskNode';
import { BPMNGatewayNode } from '../editor/nodes/BPMNGatewayNode';
import { getComplexityColor, getIndustryLabel, getIndustryIcon } from '../../utils/template-utils';

const nodeTypes: NodeTypes = {
  startEvent: BPMNStartNode,
  endEvent: BPMNEndNode,
  userTask: BPMNUserTaskNode,
  serviceTask: BPMNServiceTaskNode,
  exclusiveGateway: BPMNGatewayNode,
  parallelGateway: BPMNGatewayNode,
};

interface TemplatePreviewDialogProps {
  template: BPMNTemplate;
  onClose: () => void;
  onUse: () => void;
}

export function TemplatePreviewDialog({
  template,
  onClose,
  onUse,
}: TemplatePreviewDialogProps) {
  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="fixed inset-8 z-50 bg-white rounded-2xl shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-br from-orange-50 to-white">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-orange-100 rounded-xl text-4xl">
                {getIndustryIcon(template.industry)}
              </div>
              <div>
                <h2 className="text-gray-900 mb-1">{template.name}</h2>
                <p className="text-gray-600 mb-3">{template.description}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-lg text-sm">
                    {getIndustryLabel(template.industry)}
                  </span>
                  <span className={`px-2 py-1 rounded-lg text-sm border ${getComplexityColor(template.complexity)}`}>
                    {template.complexity}
                  </span>
                  {template.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="hover:bg-orange-100"
            >
              <X className="size-5" />
            </Button>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm">
            <Info className="size-4 text-blue-600" />
            <span className="text-gray-700">
              <strong>{template.nodes.length}</strong> nodes,{' '}
              <strong>{template.edges.length}</strong> edges
            </span>
          </div>
          {template.usageCount && (
            <div className="text-sm text-gray-600">
              <strong>{template.usageCount}</strong> lượt sử dụng
            </div>
          )}
          {template.author && (
            <div className="text-sm text-gray-600">
              By <strong>{template.author}</strong>
            </div>
          )}
        </div>

        {/* Preview Canvas */}
        <div className="flex-1 relative overflow-hidden">
          <ReactFlow
            nodes={template.nodes}
            edges={template.edges.map(edge => ({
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
            }))}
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

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            💡 Tip: Bạn có thể tùy chỉnh template sau khi áp dụng
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="hover:bg-gray-100"
            >
              Đóng
            </Button>
            <Button
              onClick={() => {
                onUse();
                onClose();
              }}
              className="bg-orange-500 hover:bg-orange-600 shadow-md"
            >
              <Download className="size-4 mr-2" />
              Dùng template này
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
