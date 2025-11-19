import { useState } from 'react';
import { Node } from 'reactflow';
import { X, FileText, Layout, Database, Link2, Upload, Trash2, Eye } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription } from '../ui/dialog';

interface PropertiesPanelProps {
  node: Node;
  onUpdateNode: (nodeId: string, data: any) => void;
  onClose: () => void;
}

export function PropertiesPanel({ node, onUpdateNode, onClose }: PropertiesPanelProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [label, setLabel] = useState(node.data.label || '');
  const [description, setDescription] = useState(node.data.description || '');
  const [role, setRole] = useState(node.data.role || '');
  const [mockups, setMockups] = useState<Array<{ id: string; name: string; url: string }>>(
    node.data.mockups || []
  );
  const [inputData, setInputData] = useState(node.data.inputData || '{\n  \n}');
  const [outputData, setOutputData] = useState(node.data.outputData || '{\n  \n}');
  const [validationRules, setValidationRules] = useState(node.data.validationRules || '');
  const [apiEndpoint, setApiEndpoint] = useState(node.data.apiEndpoint || '');
  const [apiMethod, setApiMethod] = useState(node.data.apiMethod || 'GET');
  const [swaggerLink, setSwaggerLink] = useState(node.data.swaggerLink || '');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uiLink, setUiLink] = useState(node.data.uiLink || '');

  const handleSave = () => {
    onUpdateNode(node.id, {
      label,
      description,
      role,
      mockups,
      inputData,
      outputData,
      validationRules,
      apiEndpoint,
      apiMethod,
      swaggerLink,
      uiLink,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const newMockup = {
          id: Date.now().toString() + Math.random(),
          name: file.name,
          url: event.target?.result as string,
        };
        setMockups((prev) => [...prev, newMockup]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDeleteMockup = (id: string) => {
    setMockups((prev) => prev.filter((m) => m.id !== id));
  };

  const hasMockups = mockups.length > 0;
  const hasApiInfo = apiEndpoint || swaggerLink;

  return (
    <>
      <div className="w-[420px] bg-white border-l-2 border-gray-200 flex flex-col h-full shadow-2xl">
        {/* Header - Clean Orange */}
        <div className="px-6 py-5 border-b-2 border-orange-400 flex items-center justify-between bg-orange-500">
          <div>
            <h3 className="text-white mb-1">Chi tiết đối tượng</h3>
            <p className="text-orange-50 text-xs font-mono">ID: {node.id}</p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClose} 
            className="hover:bg-orange-600 text-white"
          >
            <X className="size-5" />
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Tabs Navigation - Compact Design */}
          <div className="px-3 pt-3 pb-2 bg-gradient-to-b from-gray-50 to-white border-b border-gray-200 flex-shrink-0">
            {/* Row 1 - Primary Tabs */}
            <div className="flex gap-2 mb-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 text-sm ${
                  activeTab === 'overview'
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <FileText className="size-3.5" />
                <span className="font-medium">Tổng quan</span>
              </button>
              <button
                onClick={() => setActiveTab('ui')}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 text-sm relative ${
                  activeTab === 'ui'
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <Layout className="size-3.5" />
                <span className="font-medium">Giao diện</span>
                {hasMockups && (
                  <span className={`absolute -top-0.5 -right-0.5 size-2 bg-green-500 rounded-full border ${
                    activeTab === 'ui' ? 'border-orange-500' : 'border-white'
                  }`} />
                )}
              </button>
            </div>

            {/* Row 2 - Secondary Tabs */}
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('data')}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 text-sm ${
                  activeTab === 'data'
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <Database className="size-3.5" />
                <span className="font-medium">Dữ liệu</span>
              </button>
              <button
                onClick={() => setActiveTab('api')}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 text-sm relative ${
                  activeTab === 'api'
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <Link2 className="size-3.5" />
                <span className="font-medium">Tích hợp</span>
                {hasApiInfo && (
                  <span className={`absolute -top-0.5 -right-0.5 size-2 bg-green-500 rounded-full border ${
                    activeTab === 'api' ? 'border-orange-500' : 'border-white'
                  }`} />
                )}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-gray-50 min-h-0">
            {/* OVERVIEW TAB - Enhanced */}
            <TabsContent value="overview" className="p-6 space-y-6 m-0">
              {/* Tên Task */}
              <div className="space-y-2">
                <Label htmlFor="label" className="text-gray-800 flex items-center gap-1">
                  <span>Tên Task</span>
                  <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="label"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Nhập tên task..."
                  onBlur={handleSave}
                  className="border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 bg-white h-11 text-base"
                />
              </div>

              {/* Mô tả nghiệp vụ - BIGGER */}
              <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-800">
                  Mô tả nghiệp vụ
                </Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Mô tả chi tiết về task này... (Hỗ trợ Markdown)"
                  onBlur={handleSave}
                  className="font-mono text-sm border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 bg-white resize-none min-h-[200px] max-h-[400px] overflow-y-auto"
                />
                <div className="flex items-center gap-2 text-xs text-gray-500 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
                  <FileText className="size-3.5 text-blue-600" />
                  <span>Hỗ trợ định dạng Markdown</span>
                </div>
              </div>

              {/* Vai trò */}
              <div className="space-y-2">
                <Label htmlFor="role" className="text-gray-800">Vai trò</Label>
                <Input
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="VD: Business Analyst, Developer..."
                  onBlur={handleSave}
                  className="border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 bg-white h-11"
                />
              </div>
            </TabsContent>

            {/* UI TAB - Enhanced */}
            <TabsContent value="ui" className="p-6 space-y-6 m-0">
              {/* Link giao diện */}
              <div className="space-y-3">
                <Label htmlFor="uiLink" className="text-gray-800 flex items-center gap-2">
                  <Link2 className="size-4 text-orange-600" />
                  Link giao diện
                </Label>
                <Input
                  id="uiLink"
                  value={uiLink}
                  onChange={(e) => setUiLink(e.target.value)}
                  placeholder="https://figma.com/file/abc123 hoặc https://example.com/mockup"
                  onBlur={handleSave}
                  className="border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 bg-white h-11"
                />
                {uiLink && (
                  <a 
                    href={uiLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs text-orange-600 hover:text-orange-700 hover:underline flex items-center gap-1"
                  >
                    <span>Mở link trong tab mới</span>
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                )}
              </div>

              <div className="space-y-3">
                <Label className="text-gray-800">Mockup giao diện</Label>
                <div className="border-2 border-dashed border-orange-400 rounded-xl p-8 text-center bg-orange-50 hover:border-orange-500 hover:shadow-xl transition-all duration-200 cursor-pointer">
                  <Upload className="size-10 mx-auto mb-3 text-orange-500" />
                  <p className="text-gray-800 mb-1">Kéo thả hoặc click để tải ảnh</p>
                  <p className="text-gray-500 mb-4">Hỗ trợ PNG, JPG, JPEG</p>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => document.getElementById('file-upload')?.click()}
                    className="border-2 border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white transition-all"
                  >
                    <Upload className="size-4 mr-2" />
                    Chọn file
                  </Button>
                </div>
              </div>

              {mockups.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-gray-800">Danh sách mockup</Label>
                    <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
                      {mockups.length} ảnh
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {mockups.map((mockup) => (
                      <div key={mockup.id} className="group relative border-2 border-gray-200 rounded-xl overflow-hidden hover:border-orange-400 hover:shadow-xl transition-all duration-200">
                        <img
                          src={mockup.url}
                          alt={mockup.name}
                          className="w-full aspect-video object-cover cursor-pointer"
                          onClick={() => setSelectedImage(mockup.url)}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100 transition-opacity shadow-lg bg-white hover:bg-gray-100"
                            onClick={() => setSelectedImage(mockup.url)}
                          >
                            <Eye className="size-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                            onClick={() => {
                              handleDeleteMockup(mockup.id);
                              handleSave();
                            }}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                        <div className="p-2 bg-white border-t-2 border-gray-200">
                          <p className="text-xs text-gray-700 truncate">{mockup.name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* DATA TAB - Enhanced */}
            <TabsContent value="data" className="p-6 space-y-6 m-0">
              <div className="space-y-3">
                <Label htmlFor="inputData" className="text-gray-800 flex items-center gap-2">
                  <Database className="size-4 text-blue-600" />
                  Input Data (JSON)
                </Label>
                <Textarea
                  id="inputData"
                  value={inputData}
                  onChange={(e) => setInputData(e.target.value)}
                  placeholder='{\n  "field": "type"\n}'
                  onBlur={handleSave}
                  className="font-mono text-sm border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 bg-white resize-none min-h-[150px] max-h-[300px] overflow-y-auto"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="outputData" className="text-gray-800 flex items-center gap-2">
                  <Database className="size-4 text-green-600" />
                  Output Data (JSON)
                </Label>
                <Textarea
                  id="outputData"
                  value={outputData}
                  onChange={(e) => setOutputData(e.target.value)}
                  placeholder='{\n  "field": "type"\n}'
                  onBlur={handleSave}
                  className="font-mono text-sm border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 bg-white resize-none min-h-[150px] max-h-[300px] overflow-y-auto"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="validationRules" className="text-gray-800 flex items-center gap-2">
                  <FileText className="size-4 text-amber-600" />
                  Validation Rules
                </Label>
                <Textarea
                  id="validationRules"
                  value={validationRules}
                  onChange={(e) => setValidationRules(e.target.value)}
                  placeholder="Ví dụ: Email phải đúng định dạng, Mật khẩu không được để trống..."
                  onBlur={handleSave}
                  className="border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 bg-white resize-none min-h-[120px] max-h-[250px] overflow-y-auto"
                />
              </div>
            </TabsContent>

            {/* API TAB - Enhanced */}
            <TabsContent value="api" className="p-6 space-y-6 m-0">
              <div className="space-y-3">
                <Label htmlFor="apiMethod" className="text-gray-800">HTTP Method</Label>
                <Select value={apiMethod} onValueChange={(v) => { setApiMethod(v); handleSave(); }}>
                  <SelectTrigger id="apiMethod" className="border-2 border-gray-300 bg-white h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="GET">
                      <span className="flex items-center gap-2">
                        <span className="w-12 text-center bg-green-100 text-green-700 px-2 py-0.5 rounded">GET</span>
                      </span>
                    </SelectItem>
                    <SelectItem value="POST">
                      <span className="flex items-center gap-2">
                        <span className="w-12 text-center bg-blue-100 text-blue-700 px-2 py-0.5 rounded">POST</span>
                      </span>
                    </SelectItem>
                    <SelectItem value="PUT">
                      <span className="flex items-center gap-2">
                        <span className="w-12 text-center bg-orange-100 text-orange-700 px-2 py-0.5 rounded">PUT</span>
                      </span>
                    </SelectItem>
                    <SelectItem value="DELETE">
                      <span className="flex items-center gap-2">
                        <span className="w-12 text-center bg-red-100 text-red-700 px-2 py-0.5 rounded">DELETE</span>
                      </span>
                    </SelectItem>
                    <SelectItem value="PATCH">
                      <span className="flex items-center gap-2">
                        <span className="w-12 text-center bg-purple-100 text-purple-700 px-2 py-0.5 rounded">PATCH</span>
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label htmlFor="apiEndpoint" className="text-gray-800 flex items-center gap-2">
                  <Link2 className="size-4 text-blue-600" />
                  API Endpoint
                </Label>
                <Input
                  id="apiEndpoint"
                  value={apiEndpoint}
                  onChange={(e) => setApiEndpoint(e.target.value)}
                  placeholder="/api/auth/login"
                  onBlur={handleSave}
                  className="font-mono border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 bg-white h-11"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="swaggerLink" className="text-gray-800 flex items-center gap-2">
                  <FileText className="size-4 text-green-600" />
                  Link Swagger/OpenAPI
                </Label>
                <Input
                  id="swaggerLink"
                  value={swaggerLink}
                  onChange={(e) => setSwaggerLink(e.target.value)}
                  placeholder="https://api.example.com/swagger"
                  onBlur={handleSave}
                  className="border-2 border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 bg-white h-11"
                />
              </div>

              {(apiEndpoint || swaggerLink) && (
                <div className="p-4 bg-green-50 border-2 border-green-300 rounded-xl shadow-md">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                    <p className="text-green-800">
                      Thông tin API đã được cấu hình
                    </p>
                  </div>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Image Preview Dialog */}
      {selectedImage && (
        <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
          <DialogContent className="max-w-4xl">
            <DialogDescription className="sr-only">
              Xem trước hình ảnh mockup giao diện
            </DialogDescription>
            <img src={selectedImage} alt="Preview" className="w-full h-auto rounded-lg" />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}