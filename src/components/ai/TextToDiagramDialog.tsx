import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../ui/dialog';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Sparkles, Loader2 } from 'lucide-react';
import { Node, Edge } from 'reactflow';

interface TextToDiagramDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (nodes: Node[], edges: Edge[]) => void;
}

export function TextToDiagramDialog({ isOpen, onClose, onGenerate }: TextToDiagramDialogProps) {
  const [text, setText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) return;

    setIsGenerating(true);
    
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Generate a simple diagram based on keywords
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    // Start node
    nodes.push({
      id: 'start-1',
      type: 'startEvent',
      position: { x: 100, y: 200 },
      data: { label: 'Bắt đầu' },
    });

    let yPosition = 200;
    let lastNodeId = 'start-1';

    // Parse text for tasks
    const lowerText = text.toLowerCase();
    
    if (lowerText.includes('đăng nhập') || lowerText.includes('login')) {
      const nodeId = 'user-task-1';
      nodes.push({
        id: nodeId,
        type: 'userTask',
        position: { x: 300, y: yPosition },
        data: { 
          label: 'Người dùng nhập Email và Mật khẩu',
          description: 'Người dùng nhập thông tin đăng nhập vào form',
          inputData: '{\n  "email": "string",\n  "password": "string"\n}',
        },
      });
      edges.push({
        id: `e-${lastNodeId}-${nodeId}`,
        source: lastNodeId,
        target: nodeId,
        type: 'smoothstep',
        animated: true,
      });
      lastNodeId = nodeId;
    }

    if (lowerText.includes('kiểm tra') || lowerText.includes('xác thực') || lowerText.includes('validate')) {
      const gatewayId = 'gateway-1';
      nodes.push({
        id: gatewayId,
        type: 'exclusiveGateway',
        position: { x: 550, y: yPosition },
        data: { label: 'Thông tin hợp lệ?' },
      });
      edges.push({
        id: `e-${lastNodeId}-${gatewayId}`,
        source: lastNodeId,
        target: gatewayId,
        type: 'smoothstep',
        animated: true,
      });

      // Success path
      const successNodeId = 'service-task-1';
      nodes.push({
        id: successNodeId,
        type: 'serviceTask',
        position: { x: 750, y: yPosition - 80 },
        data: { 
          label: 'Xác thực với Hệ thống',
          apiEndpoint: '/api/auth/login',
          apiMethod: 'POST',
        },
      });
      edges.push({
        id: `e-${gatewayId}-${successNodeId}`,
        source: gatewayId,
        target: successNodeId,
        type: 'smoothstep',
        animated: true,
        label: 'Hợp lệ',
      });

      // Error path
      const errorNodeId = 'user-task-2';
      nodes.push({
        id: errorNodeId,
        type: 'userTask',
        position: { x: 750, y: yPosition + 80 },
        data: { label: 'Hiển thị thông báo lỗi' },
      });
      edges.push({
        id: `e-${gatewayId}-${errorNodeId}`,
        source: gatewayId,
        target: errorNodeId,
        type: 'smoothstep',
        animated: true,
        label: 'Không hợp lệ',
      });

      lastNodeId = successNodeId;
      yPosition -= 80;
    }

    // End node
    const endId = 'end-1';
    nodes.push({
      id: endId,
      type: 'endEvent',
      position: { x: 950, y: yPosition },
      data: { label: 'Kết thúc' },
    });
    edges.push({
      id: `e-${lastNodeId}-${endId}`,
      source: lastNodeId,
      target: endId,
      type: 'smoothstep',
      animated: true,
    });

    setIsGenerating(false);
    onGenerate(nodes, edges);
    setText('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 bg-orange-500 rounded-lg">
              <Sparkles className="size-5 text-white" />
            </div>
            <span className="text-orange-600">
              Tạo sơ đồ bằng AI
            </span>
          </DialogTitle>
          <DialogDescription>
            Mô tả quy trình nghiệp vụ bằng ngôn ngữ tự nhiên và AI sẽ tự động tạo sơ đồ cho bạn
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-gray-700">
              Mô tả quy trình nghiệp vụ bằng ngôn ngữ tự nhiên
            </label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ví dụ: Quy trình đăng nhập bắt đầu khi người dùng nhập email và mật khẩu. Hệ thống kiểm tra thông tin. Nếu hợp lệ, xác thực với hệ thống. Nếu không hợp lệ, hiển thị thông báo lỗi."
              rows={8}
              className="border-orange-200 focus:border-orange-400 focus:ring-orange-400 bg-white"
            />
          </div>

          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 shadow-sm">
            <p className="text-blue-800 mb-2 flex items-center gap-2">
              <span className="text-xl">💡</span>
              <span>Gợi ý:</span>
            </p>
            <ul className="text-blue-700 space-y-1 list-disc list-inside ml-6">
              <li>Mô tả theo trình tự các bước trong quy trình</li>
              <li>Sử dụng các từ khóa: "bắt đầu", "kiểm tra", "nếu...thì", "kết thúc"</li>
              <li>Đề cập đến các hành động của người dùng và hệ thống</li>
            </ul>
          </div>

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={onClose} disabled={isGenerating} className="hover:bg-gray-100">
              Hủy
            </Button>
            <Button 
              onClick={handleGenerate} 
              disabled={!text.trim() || isGenerating}
              className="bg-orange-500 hover:bg-orange-600 shadow-lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  Đang tạo...
                </>
              ) : (
                <>
                  <Sparkles className="size-4 mr-2" />
                  Tạo sơ đồ
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}