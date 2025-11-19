import { useState } from 'react';
import { Plus, Edit2, Trash2, Mail, Briefcase, Building } from 'lucide-react';
import { Button } from '../../ui/button';
import { Badge } from '../../ui/badge';
import { Stakeholder } from '../RequirementHub';
import { StakeholderDialog } from '../dialogs/StakeholderDialog';

interface StakeholdersTabProps {
  stakeholders: Stakeholder[];
  searchQuery: string;
  onUpdate: (stakeholders: Stakeholder[]) => void;
}

export function StakeholdersTab({ stakeholders, searchQuery, onUpdate }: StakeholdersTabProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStakeholder, setEditingStakeholder] = useState<Stakeholder | null>(null);

  const filteredStakeholders = stakeholders.filter(sh => 
    sh.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sh.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sh.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAdd = () => {
    setEditingStakeholder(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (sh: Stakeholder) => {
    setEditingStakeholder(sh);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bạn có chắc muốn xóa stakeholder này?')) {
      onUpdate(stakeholders.filter(s => s.id !== id));
    }
  };

  const handleSave = (sh: Stakeholder) => {
    if (editingStakeholder) {
      onUpdate(stakeholders.map(s => s.id === sh.id ? sh : s));
    } else {
      onUpdate([...stakeholders, sh]);
    }
    setIsDialogOpen(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-gray-900 mb-1">Stakeholders</h3>
          <p className="text-gray-600">Quản lý các bên liên quan trong dự án</p>
        </div>
        <Button onClick={handleAdd} className="bg-orange-500 hover:bg-orange-600">
          <Plus className="size-4 mr-2" />
          Thêm stakeholder
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStakeholders.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
            <p className="text-gray-500 mb-4">Chưa có stakeholder nào</p>
            <Button onClick={handleAdd} variant="outline" className="border-blue-300 text-blue-600 hover:bg-blue-50">
              <Plus className="size-4 mr-2" />
              Thêm stakeholder đầu tiên
            </Button>
          </div>
        ) : (
          filteredStakeholders.map(sh => (
            <div key={sh.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="text-gray-900 mb-1">{sh.name}</h4>
                  <div className="flex items-center gap-1 text-gray-600 mb-1">
                    <Briefcase className="size-3" />
                    <span>{sh.role}</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-600 mb-2">
                    <Building className="size-3" />
                    <span>{sh.department}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 text-gray-500 mb-3">
                <Mail className="size-3" />
                <span className="truncate">{sh.email}</span>
              </div>

              <div className="flex flex-wrap gap-1 mb-3">
                {sh.responsibilities.slice(0, 3).map((resp, idx) => (
                  <Badge key={idx} variant="outline" className="text-[10px]">
                    {resp}
                  </Badge>
                ))}
                {sh.responsibilities.length > 3 && (
                  <Badge variant="outline" className="text-[10px]">
                    +{sh.responsibilities.length - 3}
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-1 pt-3 border-t border-gray-100">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(sh)} className="flex-1">
                  <Edit2 className="size-3 mr-1" />
                  Sửa
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(sh.id)} className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50">
                  <Trash2 className="size-3 mr-1" />
                  Xóa
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {isDialogOpen && (
        <StakeholderDialog
          stakeholder={editingStakeholder}
          onClose={() => setIsDialogOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}