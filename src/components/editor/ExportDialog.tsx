import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Node, Edge } from 'reactflow';
import { Download, FileJson, FileImage, FileCode } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  nodes: Node[];
  edges: Edge[];
  diagramName: string;
}

export function ExportDialog({ isOpen, onClose, nodes, edges, diagramName }: ExportDialogProps) {
  const [exportFormat, setExportFormat] = useState<'json' | 'png' | 'svg' | 'bpmn'>('json');

  const handleExport = () => {
    switch (exportFormat) {
      case 'json':
        exportJSON();
        break;
      case 'png':
        exportPNG();
        break;
      case 'svg':
        exportSVG();
        break;
      case 'bpmn':
        exportBPMN();
        break;
    }
    onClose();
  };

  const exportJSON = () => {
    const data = {
      name: diagramName,
      nodes,
      edges,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadFile(blob, `${diagramName}.json`);
    toast.success('Đã xuất file JSON');
  };

  const exportPNG = () => {
    // In a real implementation, you would use html2canvas or a similar library
    // to capture the canvas as an image
    toast.info('Chức năng xuất PNG đang được phát triển');
  };

  const exportSVG = () => {
    toast.info('Chức năng xuất SVG đang được phát triển');
  };

  const exportBPMN = () => {
    // Generate basic BPMN XML
    const xml = generateBPMNXML(nodes, edges);
    const blob = new Blob([xml], { type: 'application/xml' });
    downloadFile(blob, `${diagramName}.bpmn`);
    toast.success('Đã xuất file BPMN XML');
  };

  const generateBPMNXML = (nodes: Node[], edges: Edge[]): string => {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"\n';
    xml += '  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"\n';
    xml += '  xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"\n';
    xml += '  xmlns:di="http://www.omg.org/spec/DD/20100524/DI">\n';
    xml += '  <process id="Process_1" isExecutable="false">\n';

    // Add nodes
    nodes.forEach(node => {
      const elementType = getElementType(node.type || '');
      xml += `    <${elementType} id="${node.id}" name="${node.data.label || ''}"`;
      
      if (node.data.apiEndpoint) {
        xml += ` implementation="webService"`;
      }
      
      xml += ' />\n';
    });

    // Add edges
    edges.forEach(edge => {
      xml += `    <sequenceFlow id="${edge.id}" sourceRef="${edge.source}" targetRef="${edge.target}"`;
      if (edge.label) {
        xml += ` name="${edge.label}"`;
      }
      xml += ' />\n';
    });

    xml += '  </process>\n';
    xml += '</definitions>';
    
    return xml;
  };

  const getElementType = (nodeType: string): string => {
    const mapping: Record<string, string> = {
      startEvent: 'startEvent',
      endEvent: 'endEvent',
      userTask: 'userTask',
      serviceTask: 'serviceTask',
      exclusiveGateway: 'exclusiveGateway',
      parallelGateway: 'parallelGateway',
    };
    return mapping[nodeType] || 'task';
  };

  const downloadFile = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportOptions = [
    {
      format: 'json' as const,
      icon: FileJson,
      title: 'JSON',
      description: 'Chứa toàn bộ thông tin sơ đồ và metadata',
      color: 'text-blue-600',
    },
    {
      format: 'png' as const,
      icon: FileImage,
      title: 'PNG',
      description: 'Ảnh để chèn vào tài liệu',
      color: 'text-green-600',
    },
    {
      format: 'svg' as const,
      icon: FileImage,
      title: 'SVG',
      description: 'Vector graphics có thể scale',
      color: 'text-purple-600',
    },
    {
      format: 'bpmn' as const,
      icon: FileCode,
      title: 'BPMN XML',
      description: 'Tương thích với các công cụ BPMN khác',
      color: 'text-orange-600',
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 bg-orange-500 rounded-lg">
              <Download className="size-5 text-white" />
            </div>
            Xuất sơ đồ
          </DialogTitle>
          <DialogDescription>
            Chọn định dạng file để xuất sơ đồ của bạn
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-3">
            {exportOptions.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.format}
                  onClick={() => setExportFormat(option.format)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    exportFormat === option.format
                      ? 'border-orange-500 bg-orange-50 shadow-lg'
                      : 'border-gray-200 hover:border-orange-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      exportFormat === option.format ? 'bg-orange-500' : 'bg-gray-200'
                    }`}>
                      <Icon className={`size-6 ${exportFormat === option.format ? 'text-white' : option.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-gray-900 mb-1">{option.title}</div>
                      <div className="text-gray-600">{option.description}</div>
                    </div>
                    {exportFormat === option.format && (
                      <div className="text-orange-600 text-xl">✓</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-4 shadow-sm">
            <p className="text-gray-700 mb-2">File sẽ được xuất:</p>
            <p className="text-gray-900">
              {diagramName}.{exportFormat}
            </p>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose} className="hover:bg-gray-100">
              Hủy
            </Button>
            <Button 
              onClick={handleExport}
              className="bg-orange-500 hover:bg-orange-600 shadow-lg"
            >
              <Download className="size-4 mr-2" />
              Xuất file
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}