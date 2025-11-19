import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ReactFlowProvider } from 'reactflow';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { Dashboard } from './components/dashboard/Dashboard';
import { DiagramEditor } from './components/editor/DiagramEditor';
import { RequirementHub, Requirement, BusinessRule, Stakeholder, Goal } from './components/requirements/RequirementHub';
import { Toaster } from './components/ui/sonner';

export type DiagramStatus = 'draft' | 'in_review' | 'approved' | 'archived';

export interface Diagram {
  id: string;
  name: string;
  type: 'BPMN' | 'Flowchart';
  createdAt: Date;
  updatedAt: Date;
  data: any;
  thumbnail?: string;
  status: DiagramStatus;
  projectId: string;
  folderId?: string;
  userId: string; // 🔥 NEW: Link to user who created it
}

export interface Folder {
  id: string;
  name: string;
  parentId?: string;
  projectId: string;
  createdAt: Date;
  userId: string; // 🔥 NEW: Link to user
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string; // 🔥 NEW: Link to user
}

function AppContent() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'editor' | 'requirements'>('dashboard');
  const [currentDiagram, setCurrentDiagram] = useState<Diagram | null>(null);
  const [currentProjectId, setCurrentProjectId] = useState<string>('project-1');
  
  // Requirements data
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [businessRules, setBusinessRules] = useState<BusinessRule[]>([]);
  const [stakeholders, setStakeholders] = useState<Stakeholder[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  // Projects data (will be filtered by userId)
  const [projects, setProjects] = useState<Project[]>([
    {
      id: 'project-1',
      name: 'Website E-commerce Di động',
      description: 'Dự án xây dựng website thương mại điện tử',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-01-20'),
      userId: '1', // Admin's project
    },
    {
      id: 'project-2',
      name: 'Hệ thống CRM Nội bộ',
      description: 'Quản lý quan hệ khách hàng',
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-18'),
      userId: '1', // Admin's project
    },
  ]);

  // Folders data
  const [folders, setFolders] = useState<Folder[]>([
    {
      id: 'folder-1',
      name: 'Module: Quản lý Người dùng',
      projectId: 'project-1',
      createdAt: new Date('2024-01-02'),
      userId: '1',
    },
    {
      id: 'folder-2',
      name: 'Module: Cổng Thanh toán',
      projectId: 'project-1',
      createdAt: new Date('2024-01-03'),
      userId: '1',
    },
    {
      id: 'folder-3',
      name: 'Module: Vận đơn',
      projectId: 'project-1',
      createdAt: new Date('2024-01-04'),
      userId: '1',
    },
  ]);

  // Diagrams data
  const [diagrams, setDiagrams] = useState<Diagram[]>([
    {
      id: '1',
      name: 'Luồng Đăng ký',
      type: 'BPMN',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-20'),
      data: null,
      status: 'approved',
      projectId: 'project-1',
      folderId: 'folder-1',
      userId: '1',
    },
    {
      id: '2',
      name: 'Luồng Đăng nhập',
      type: 'BPMN',
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-18'),
      data: null,
      status: 'approved',
      projectId: 'project-1',
      folderId: 'folder-1',
      userId: '1',
    },
    {
      id: '3',
      name: 'Luồng Quên mật khẩu',
      type: 'Flowchart',
      createdAt: new Date('2024-01-12'),
      updatedAt: new Date('2024-01-19'),
      data: null,
      status: 'in_review',
      projectId: 'project-1',
      folderId: 'folder-1',
      userId: '1',
    },
    {
      id: '4',
      name: 'Luồng Thanh toán qua VNPay',
      type: 'BPMN',
      createdAt: new Date('2024-01-14'),
      updatedAt: new Date('2024-01-15'),
      data: null,
      status: 'draft',
      projectId: 'project-1',
      folderId: 'folder-2',
      userId: '1',
    },
    {
      id: '5',
      name: 'Xử lý Hoàn tiền',
      type: 'Flowchart',
      createdAt: new Date('2024-01-16'),
      updatedAt: new Date('2024-01-17'),
      data: null,
      status: 'draft',
      projectId: 'project-1',
      folderId: 'folder-2',
      userId: '1',
    },
  ]);

  const handleCreateProject = (name: string, description?: string, userId?: string) => {
    const newProject: Project = {
      id: `project-${Date.now()}`,
      name,
      description,
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: userId || '1', // Default to current user
    };
    setProjects([...projects, newProject]);
  };

  const handleCreateFolder = (name: string, projectId: string, parentId?: string, userId?: string) => {
    const newFolder: Folder = {
      id: `folder-${Date.now()}`,
      name,
      projectId,
      parentId,
      createdAt: new Date(),
      userId: userId || '1',
    };
    setFolders([...folders, newFolder]);
  };

  const handleCreateDiagram = (name: string, type: 'BPMN' | 'Flowchart', projectId: string, folderId?: string, userId?: string) => {
    const newDiagram: Diagram = {
      id: Date.now().toString(),
      name,
      type,
      createdAt: new Date(),
      updatedAt: new Date(),
      data: null,
      status: 'draft',
      projectId,
      folderId,
      userId: userId || '1',
    };
    setDiagrams([...diagrams, newDiagram]);
    setCurrentDiagram(newDiagram);
    setCurrentView('editor');
  };

  const handleOpenDiagram = (diagram: Diagram) => {
    setCurrentDiagram(diagram);
    setCurrentView('editor');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setCurrentDiagram(null);
  };

  const handleSaveDiagram = (diagramData: any) => {
    if (currentDiagram) {
      const updatedDiagrams = diagrams.map(d =>
        d.id === currentDiagram.id
          ? { ...d, data: diagramData, updatedAt: new Date() }
          : d
      );
      setDiagrams(updatedDiagrams);
      setCurrentDiagram({ ...currentDiagram, data: diagramData, updatedAt: new Date() });
    }
  };

  const handleDeleteDiagram = (id: string) => {
    setDiagrams(diagrams.filter(d => d.id !== id));
  };

  const handleDeleteProject = (id: string) => {
    setProjects(projects.filter(p => p.id !== id));
    setFolders(folders.filter(f => f.projectId !== id));
    setDiagrams(diagrams.filter(d => {
      const folder = folders.find(f => f.id === d.folderId);
      return !folder || folder.projectId !== id;
    }));
  };

  const handleDeleteFolder = (id: string) => {
    setFolders(folders.filter(f => f.id !== id && f.parentId !== id));
    setDiagrams(diagrams.filter(d => d.folderId !== id));
  };

  const handleUpdateDiagramStatus = (diagramId: string, status: DiagramStatus) => {
    setDiagrams(diagrams.map(d =>
      d.id === diagramId ? { ...d, status, updatedAt: new Date() } : d
    ));
  };

  const handleMoveDiagram = (diagramId: string, targetFolderId?: string) => {
    setDiagrams(diagrams.map(d =>
      d.id === diagramId ? { ...d, folderId: targetFolderId, updatedAt: new Date() } : d
    ));
  };

  const handleMoveFolder = (folderId: string, targetParentId?: string) => {
    setFolders(folders.map(f =>
      f.id === folderId ? { ...f, parentId: targetParentId } : f
    ));
  };

  return (
    <div className="h-screen w-screen overflow-hidden">
      {currentView === 'dashboard' ? (
        <Dashboard
          projects={projects}
          folders={folders}
          diagrams={diagrams}
          onCreateProject={handleCreateProject}
          onCreateFolder={handleCreateFolder}
          onCreateDiagram={handleCreateDiagram}
          onOpenDiagram={handleOpenDiagram}
          onDeleteDiagram={handleDeleteDiagram}
          onDeleteProject={handleDeleteProject}
          onDeleteFolder={handleDeleteFolder}
          onUpdateDiagramStatus={handleUpdateDiagramStatus}
          onMoveDiagram={handleMoveDiagram}
          onMoveFolder={handleMoveFolder}
          onOpenRequirementHub={(projectId) => {
            setCurrentProjectId(projectId);
            setCurrentView('requirements');
          }}
        />
      ) : currentView === 'editor' ? (
        <ReactFlowProvider>
          <DiagramEditor
            diagram={currentDiagram}
            onBack={handleBackToDashboard}
            onSave={handleSaveDiagram}
            projectName={
              currentDiagram 
                ? projects.find(p => p.id === currentDiagram.projectId)?.name 
                : undefined
            }
            folderName={
              currentDiagram && currentDiagram.folderId
                ? folders.find(f => f.id === currentDiagram.folderId)?.name
                : undefined
            }
          />
        </ReactFlowProvider>
      ) : (
        <RequirementHub
          projectId={currentProjectId}
          requirements={requirements}
          businessRules={businessRules}
          stakeholders={stakeholders}
          goals={goals}
          onUpdateRequirements={setRequirements}
          onUpdateBusinessRules={setBusinessRules}
          onUpdateStakeholders={setStakeholders}
          onUpdateGoals={setGoals}
          onClose={handleBackToDashboard}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <AppContent />
              </ProtectedRoute>
            }
          />

          {/* Redirect root to app */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>

        {/* Toast notifications */}
        <Toaster position="top-right" />
      </BrowserRouter>
    </AuthProvider>
  );
}
