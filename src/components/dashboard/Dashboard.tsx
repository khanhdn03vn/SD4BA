import { useState } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Project, Folder, Diagram, DiagramStatus } from '../../App';
import { ProjectTree } from './ProjectTree';
import { CreateProjectDialog } from './CreateProjectDialog';
import { CreateFolderDialog } from './CreateFolderDialog';
import { CreateDiagramDialog } from './CreateDiagramDialog';
import { Breadcrumbs } from './Breadcrumbs';
import { Sidebar } from './Sidebar';
import { useAuth } from '@/contexts/AuthContext';

interface DashboardProps {
  projects: Project[];
  folders: Folder[];
  diagrams: Diagram[];
  onCreateProject: (name: string, description?: string) => void;
  onCreateFolder: (name: string, projectId: string, parentId?: string) => void;
  onCreateDiagram: (name: string, type: 'BPMN' | 'Flowchart', projectId: string, folderId?: string) => void;
  onOpenDiagram: (diagram: Diagram) => void;
  onDeleteDiagram: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onDeleteFolder: (id: string) => void;
  onUpdateDiagramStatus: (diagramId: string, status: DiagramStatus) => void;
  onMoveDiagram: (diagramId: string, targetFolderId?: string) => void;
  onMoveFolder: (folderId: string, targetParentId?: string) => void;
  onOpenRequirementHub?: (projectId: string) => void;
}

export function Dashboard({
  projects,
  folders,
  diagrams,
  onCreateProject,
  onCreateFolder,
  onCreateDiagram,
  onOpenDiagram,
  onDeleteDiagram,
  onDeleteProject,
  onDeleteFolder,
  onUpdateDiagramStatus,
  onMoveDiagram,
  onMoveFolder,
  onOpenRequirementHub,
}: DashboardProps) {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DiagramStatus | 'all'>('all');
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false);
  const [isCreateDiagramOpen, setIsCreateDiagramOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [currentPath, setCurrentPath] = useState<Array<{ id: string; name: string; type: 'project' | 'folder' }>>([]);
  const [activeMenuItem, setActiveMenuItem] = useState('dashboard');

  // 🔥 Filter data by current user
  const userProjects = projects.filter(p => p.userId === user?.id);
  const userFolders = folders.filter(f => f.userId === user?.id);
  const userDiagrams = diagrams.filter(d => d.userId === user?.id);

  const handleNavigate = (path: Array<{ id: string; name: string; type: 'project' | 'folder' }>) => {
    setCurrentPath(path);
    if (path.length > 0) {
      const last = path[path.length - 1];
      if (last.type === 'project') {
        setSelectedProjectId(last.id);
        setSelectedFolderId(null);
      } else {
        setSelectedFolderId(last.id);
      }
    } else {
      setSelectedProjectId(null);
      setSelectedFolderId(null);
    }
  };

  const filteredDiagrams = userDiagrams.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateFolderClick = (projectId?: string, parentId?: string) => {
    if (projectId) {
      setSelectedProjectId(projectId);
      setSelectedFolderId(parentId || null);
      setIsCreateFolderOpen(true);
    }
  };

  const handleCreateDiagramClick = (projectId?: string, folderId?: string) => {
    setSelectedProjectId(projectId || null);
    setSelectedFolderId(folderId || null);
    setIsCreateDiagramOpen(true);
  };

  const handleMenuNavigate = (itemId: string) => {
    setActiveMenuItem(itemId);
    // TODO: Handle navigation to different sections when implemented
  };

  return (
    <div className="h-full flex bg-gray-50">
      {/* Sidebar */}
      <Sidebar activeItem={activeMenuItem} onNavigate={handleMenuNavigate} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-xl border-b border-gray-200/50 px-8 py-6 shadow-sm">
          <div className="max-w-[1800px] mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-gray-900 mb-2">
                  Quản lý Dự án
                </h1>
                <p className="text-gray-600">Tổ chức và quản lý sơ đồ quy trình nghiệp vụ</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="lg"
                  onClick={() => setIsCreateProjectOpen(true)}
                  className="bg-orange-500 hover:bg-orange-600 shadow-lg hover:shadow-xl transition-all"
                >
                  <Plus className="size-5 mr-2" />
                  Tạo Dự án mới
                </Button>
              </div>
            </div>

            {/* Breadcrumbs */}
            {currentPath.length > 0 && (
              <Breadcrumbs path={currentPath} onNavigate={handleNavigate} />
            )}

            {/* Filters */}
            <div className="flex items-center gap-4 mt-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
                <Input
                  placeholder="Tìm kiếm sơ đồ..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-white border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="size-4 text-gray-500" />
                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as DiagramStatus | 'all')}>
                  <SelectTrigger className="w-[180px] bg-white border-gray-300">
                    <SelectValue placeholder="Lọc theo trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tất cả trạng thái</SelectItem>
                    <SelectItem value="draft">📝 Nháp</SelectItem>
                    <SelectItem value="in_review">🔍 Đang duyệt</SelectItem>
                    <SelectItem value="approved">✅ Đã duyệt</SelectItem>
                    <SelectItem value="archived">📦 Lưu trữ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto px-8 py-6">
          <div className="max-w-[1800px] mx-auto">
            {userProjects.length === 0 ? (
              <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-orange-100 mb-6">
                  <svg className="w-10 h-10 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                    />
                  </svg>
                </div>
                <p className="text-gray-500 mb-4">Chưa có dự án nào. Hãy tạo dự án đầu tiên!</p>
                <Button
                  onClick={() => setIsCreateProjectOpen(true)}
                  className="bg-orange-500 hover:bg-orange-600 shadow-lg"
                >
                  <Plus className="size-4 mr-2" />
                  Tạo Dự án mới
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {userProjects.map((project) => {
                  // Get all diagrams for this project (now we can use projectId directly)
                  const projectDiagrams = filteredDiagrams.filter((d) => d.projectId === project.id);

                  return (
                    <ProjectTree
                      key={project.id}
                      project={project}
                      folders={userFolders.filter((f) => f.projectId === project.id)}
                      diagrams={projectDiagrams}
                      onCreateFolder={handleCreateFolderClick}
                      onCreateDiagram={handleCreateDiagramClick}
                      onOpenDiagram={onOpenDiagram}
                      onDeleteDiagram={onDeleteDiagram}
                      onDeleteProject={onDeleteProject}
                      onDeleteFolder={onDeleteFolder}
                      onUpdateDiagramStatus={onUpdateDiagramStatus}
                      onNavigate={handleNavigate}
                      onOpenRequirementHub={onOpenRequirementHub}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <CreateProjectDialog
        isOpen={isCreateProjectOpen}
        onClose={() => setIsCreateProjectOpen(false)}
        onCreate={onCreateProject}
      />

      <CreateFolderDialog
        isOpen={isCreateFolderOpen}
        onClose={() => setIsCreateFolderOpen(false)}
        onCreate={(name) => {
          if (selectedProjectId) {
            onCreateFolder(name, selectedProjectId, selectedFolderId || undefined);
          }
        }}
      />

      <CreateDiagramDialog
        isOpen={isCreateDiagramOpen}
        onClose={() => setIsCreateDiagramOpen(false)}
        onCreate={(name, type) => {
          if (selectedProjectId) {
            onCreateDiagram(name, type, selectedProjectId, selectedFolderId || undefined);
          }
        }}
      />
    </div>
  );
}