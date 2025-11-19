import { useState } from 'react';
import { Plus, Edit2, Trash2, Link2, Calendar, User } from 'lucide-react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Requirement } from '../RequirementHub';
import { RequirementDialog } from '../dialogs/RequirementDialog';

interface RequirementsTabProps {
  requirements: Requirement[];
  searchQuery: string;
  onUpdate: (requirements: Requirement[]) => void;
}

export function RequirementsTab({ requirements, searchQuery, onUpdate }: RequirementsTabProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRequirement, setEditingRequirement] = useState<Requirement | null>(null);

  const filteredRequirements = requirements.filter(req => 
    req.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    req.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    req.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = () => {
    setEditingRequirement(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (req: Requirement) => {
    setEditingRequirement(req);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc muốn xóa yêu cầu này?')) {
      onUpdate(requirements.filter(r => r.id !== id));
    }
  };

  const handleSave = (req: Requirement) => {
    if (editingRequirement) {
      onUpdate(requirements.map(r => r.id === req.id ? req : r));
    } else {
      onUpdate([...requirements, req]);
    }
    setIsDialogOpen(false);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-700 border-red-200';
      case 'Medium': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Low': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Draft': return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'Approved': return 'bg-green-100 text-green-700 border-green-200';
      case 'Implemented': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Rejected': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-gray-900 mb-1">Quản lý Yêu cầu</h3>
          <p className="text-gray-600">Định nghĩa và quản lý tất cả yêu cầu nghiệp vụ</p>
        </div>
        <Button onClick={handleAdd} className="bg-orange-500 hover:bg-orange-600">
          <Plus className="size-4 mr-2" />
          Thêm yêu cầu
        </Button>
      </div>

      <div className="space-y-3">
        {filteredRequirements.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
            <p className="text-gray-500 mb-4">Chưa có yêu cầu nào</p>
            <Button onClick={handleAdd} variant="outline" className="border-orange-300 text-orange-600 hover:bg-orange-50">
              <Plus className="size-4 mr-2" />
              Tạo yêu cầu đầu tiên
            </Button>
          </div>
        ) : (
          filteredRequirements.map(req => (
            <div key={req.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-orange-100 text-orange-700 border-orange-200">
                      {req.code}
                    </Badge>
                    <Badge className={getPriorityColor(req.priority)}>
                      {req.priority}
                    </Badge>
                    <Badge className={getStatusColor(req.status)}>
                      {req.status}
                    </Badge>
                  </div>
                  <h4 className="text-gray-900 mb-2">{req.title}</h4>
                  <p className="text-gray-600">{req.description}</p>
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(req)}>
                    <Edit2 className="size-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(req.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-4 text-gray-500 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-1">
                  <Calendar className="size-3" />
                  <span>{req.createdDate}</span>
                </div>
                <div className="flex items-center gap-1">
                  <User className="size-3" />
                  <span>{req.stakeholders.length} stakeholders</span>
                </div>
                {req.linkedNodes.length > 0 && (
                  <div className="flex items-center gap-1">
                    <Link2 className="size-3" />
                    <span>{req.linkedNodes.length} nodes liên kết</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {isDialogOpen && (
        <RequirementDialog
          requirement={editingRequirement}
          onClose={() => setIsDialogOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}