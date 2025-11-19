import { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  FileText,
  MoreVertical,
  Plus,
  Trash2,
  Edit,
  FolderPlus,
  BookOpen,
} from 'lucide-react';
import { Project, Folder as FolderType, Diagram, DiagramStatus } from '../../App';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '../ui/dropdown-menu';
import { getStatusBadge } from './StatusBadge';

interface ProjectTreeProps {
  project: Project;
  folders: FolderType[];
  diagrams: Diagram[];
  onCreateFolder: (projectId: string, parentId?: string) => void;
  onCreateDiagram: (projectId: string, folderId?: string) => void;
  onOpenDiagram: (diagram: Diagram) => void;
  onDeleteDiagram: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onDeleteFolder: (id: string) => void;
  onUpdateDiagramStatus: (diagramId: string, status: DiagramStatus) => void;
  onNavigate: (path: Array<{ id: string; name: string; type: 'project' | 'folder' }>) => void;
  onOpenRequirementHub?: (projectId: string) => void;
}

export function ProjectTree({
  project,
  folders,
  diagrams,
  onCreateFolder,
  onCreateDiagram,
  onOpenDiagram,
  onDeleteDiagram,
  onDeleteProject,
  onDeleteFolder,
  onUpdateDiagramStatus,
  onNavigate,
  onOpenRequirementHub,
}: ProjectTreeProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set([project.id]));

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  const isExpanded = (folderId: string) => expandedFolders.has(folderId);

  const getRootFolders = () => folders.filter((f) => !f.parentId);
  const getChildFolders = (parentId: string) => folders.filter((f) => f.parentId === parentId);
  const getFolderDiagrams = (folderId: string) => diagrams.filter((d) => d.folderId === folderId);
  const getProjectDiagrams = () => diagrams.filter((d) => !d.folderId);

  const renderFolder = (folder: FolderType, level: number = 1) => {
    const childFolders = getChildFolders(folder.id);
    const folderDiagrams = getFolderDiagrams(folder.id);
    const hasChildren = childFolders.length > 0 || folderDiagrams.length > 0;
    const expanded = isExpanded(folder.id);

    return (
      <div key={folder.id} className="ml-6">
        <div
          className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-white/50 group transition-colors cursor-pointer"
          onClick={() => hasChildren && toggleFolder(folder.id)}
        >
          {hasChildren ? (
            expanded ? (
              <ChevronDown className="size-4 text-gray-400" />
            ) : (
              <ChevronRight className="size-4 text-gray-400" />
            )
          ) : (
            <div className="size-4" />
          )}

          {expanded ? (
            <FolderOpen className="size-5 text-amber-500" />
          ) : (
            <Folder className="size-5 text-amber-500" />
          )}

          <span className="flex-1 text-gray-900">{folder.name}</span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onCreateDiagram(project.id, folder.id)}>
                <Plus className="size-4 mr-2" />
                Tạo sơ đồ mới
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCreateFolder(project.id, folder.id)}>
                <FolderPlus className="size-4 mr-2" />
                Tạo thư mục con
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDeleteFolder(folder.id)} className="text-red-600">
                <Trash2 className="size-4 mr-2" />
                Xóa thư mục
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {expanded && (
          <div className="ml-2">
            {childFolders.map((childFolder) => renderFolder(childFolder, level + 1))}
            {folderDiagrams.map((diagram) => renderDiagram(diagram, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const renderDiagram = (diagram: Diagram, level: number = 0) => {
    return (
      <div
        key={diagram.id}
        className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-orange-50 group transition-colors cursor-pointer ml-6"
        onClick={() => onOpenDiagram(diagram)}
      >
        <div className="size-4" />
        <FileText className="size-5 text-orange-500" />
        <span className="flex-1 text-gray-900">{diagram.name}</span>
        {getStatusBadge(diagram.status)}
        <span className="text-xs text-gray-500 px-2 py-1 bg-gray-100 rounded">{diagram.type}</span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onOpenDiagram(diagram)}>
              <Edit className="size-4 mr-2" />
              Mở sơ đồ
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Đổi trạng thái</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onClick={() => onUpdateDiagramStatus(diagram.id, 'draft')}>
                  📝 Nháp
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onUpdateDiagramStatus(diagram.id, 'in_review')}>
                  🔍 Đang duyệt
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onUpdateDiagramStatus(diagram.id, 'approved')}>
                  ✅ Đã duyệt
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onUpdateDiagramStatus(diagram.id, 'archived')}>
                  📦 Lưu trữ
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onDeleteDiagram(diagram.id)} className="text-red-600">
              <Trash2 className="size-4 mr-2" />
              Xóa sơ đồ
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  };

  const expanded = isExpanded(project.id);
  const rootFolders = getRootFolders();
  const projectDiagrams = getProjectDiagrams();

  return (
    <div className="bg-white rounded-xl border-2 border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      {/* Project Header */}
      <div
        className="flex items-center gap-3 p-4 bg-orange-50 border-b border-gray-200 cursor-pointer hover:bg-orange-100 transition-colors"
        onClick={() => toggleFolder(project.id)}
      >
        {expanded ? <ChevronDown className="size-5 text-gray-600" /> : <ChevronRight className="size-5 text-gray-600" />}

        <div className="p-2 bg-orange-500 rounded-lg">
          <svg
            className="size-5 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
            />
          </svg>
        </div>

        <div className="flex-1">
          <h3 className="text-gray-900">{project.name}</h3>
          {project.description && <p className="text-gray-600">{project.description}</p>}
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="sm">
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onCreateDiagram(project.id)}>
                <Plus className="size-4 mr-2" />
                Tạo sơ đồ mới
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCreateFolder(project.id)}>
                <FolderPlus className="size-4 mr-2" />
                Tạo thư mục
              </DropdownMenuItem>
              {onOpenRequirementHub && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenRequirementHub(project.id);
                    }}
                  >
                    <BookOpen className="size-4 mr-2" />
                    Requirement Hub
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onDeleteProject(project.id)} className="text-red-600">
                <Trash2 className="size-4 mr-2" />
                Xóa dự án
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Project Content */}
      {expanded && (
        <div className="p-4">
          {rootFolders.length === 0 && projectDiagrams.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="mb-3">Dự án chưa có sơ đồ hoặc thư mục nào</p>
              <div className="flex gap-2 justify-center">
                <Button variant="outline" size="sm" onClick={() => onCreateFolder(project.id)}>
                  <FolderPlus className="size-4 mr-2" />
                  Tạo thư mục
                </Button>
                <Button size="sm" onClick={() => onCreateDiagram(project.id)}>
                  <Plus className="size-4 mr-2" />
                  Tạo sơ đồ
                </Button>
              </div>
            </div>
          ) : (
            <>
              {rootFolders.map((folder) => renderFolder(folder))}
              {projectDiagrams.map((diagram) => renderDiagram(diagram))}
            </>
          )}
        </div>
      )}
    </div>
  );
}