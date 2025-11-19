import { useVersionControl } from "../../hooks/useVersionControl";
import { useUndoRedo } from "../../hooks/useUndoRedo";
import { VersionHistoryPanel } from "../version-control/VersionHistoryPanel";
import { VersionCompareView } from "../version-control/VersionCompareView";
import { TemplateLibraryPanel } from "../templates/TemplateLibraryPanel";
import { BPMNTemplate } from "../../types/template";
import { applyTemplate } from "../../utils/template-utils";
import { useCallback as useCallbackReact, useEffect, useRef, useState } from "react";

import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  BackgroundVariant,
  NodeTypes,
  EdgeTypes,
  NodeResizeControl,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import "../simulation/simulation-styles.css";
import {
  ArrowLeft,
  Save,
  Download,
  Sparkles,
  Share2,
  Play,
  History,
  Library,
  Maximize2,
  Undo2,
  Redo2,
  ChevronRight,
  Home,
  Folder,
  FileText,
} from "lucide-react";
import { Button } from "../ui/button";
import { Diagram } from "../../App";
import { Palette } from "./Palette";
import { PropertiesPanel } from "./PropertiesPanel";
import { ContextMenu } from "./ContextMenu";
import { TextToDiagramDialog } from "../ai/TextToDiagramDialog";
import { ExportDialog } from "./ExportDialog";
import { CommentingSystem } from "../comments/CommentingSystem";
import { TeamMember } from "../comments/types";
import { BPMNStartNode } from "./nodes/BPMNStartNode";
import { BPMNEndNode } from "./nodes/BPMNEndNode";
import { BPMNUserTaskNode } from "./nodes/BPMNUserTaskNode";
import { BPMNServiceTaskNode } from "./nodes/BPMNServiceTaskNode";
import { BPMNGatewayNode } from "./nodes/BPMNGatewayNode";
import { BPMNPoolNode } from "./nodes/BPMNPoolNode";
import { BPMNLaneNode } from "./nodes/BPMNLaneNode";
import { BPMNTextNode } from "./nodes/BPMNTextNode";
import { EditableEdge } from "./edges/EditableEdge";
import { SimulationControlPanel } from "../simulation/SimulationControlPanel";
import { SimulationTooltip } from "../simulation/SimulationTooltip";
import { useSimulation } from "../simulation/useSimulation";
import { QuickConnectPanel } from "./QuickConnectPanel";
import { 
  getNodeSuggestions, 
  calculateNewNodePosition, 
  getDefaultNodeSize,
  getDefaultNodeLabel,
} from "./quick-connect-utils";
import { toast } from "sonner@2.0.3";
import { DiagramVersion, VersionCompareState } from "../../types/version-control";

const nodeTypes: NodeTypes = {
  pool: BPMNPoolNode,
  lane: BPMNLaneNode,
  startEvent: BPMNStartNode,
  endEvent: BPMNEndNode,
  userTask: BPMNUserTaskNode,
  serviceTask: BPMNServiceTaskNode,
  exclusiveGateway: BPMNGatewayNode,
  parallelGateway: BPMNGatewayNode,
  text: BPMNTextNode,
};

const edgeTypes: EdgeTypes = {
  editable: EditableEdge,
};

interface DiagramEditorProps {
  diagram: Diagram | null;
  onBack: () => void;
  onSave: (data: any) => void;
  projectName?: string;
  folderName?: string;
}

export function DiagramEditor({
  diagram,
  onBack,
  onSave,
  projectName,
  folderName,
}: DiagramEditorProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(
    null,
  );
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    node: Node;
  } | null>(null);
  const [isTextToDiagramOpen, setIsTextToDiagramOpen] =
    useState(false);
  const [isExportDialogOpen, setIsExportDialogOpen] =
    useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] =
    useState(false);
  const [isSimulationMode, setIsSimulationMode] = useState(false);
  const [quickConnectNode, setQuickConnectNode] = useState<{
    node: Node;
    position: { x: number; y: number };
  } | null>(null);
  const [isVersionHistoryOpen, setIsVersionHistoryOpen] = useState(false);
  const [versionCompareState, setVersionCompareState] = useState<VersionCompareState>({
    isComparing: false,
    versionA: null,
    versionB: null,
    diff: null,
  });
  const [isTemplateLibraryOpen, setIsTemplateLibraryOpen] = useState(false);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const autoSaveTimerRef = useRef<NodeJS.Timeout>();
  const clickTimerRef = useRef<NodeJS.Timeout>();
  const reactFlowInstance = useReactFlow();
  
  // Undo/Redo hook
  const undoRedo = useUndoRedo({ maxHistorySize: 50 });

  // Comment mode state
  const [isCommentMode, setIsCommentMode] = useState(false);

  // Keep reference to takeSnapshot to avoid re-renders
  const takeSnapshotRef = useRef(undoRedo.takeSnapshot);
  useEffect(() => {
    takeSnapshotRef.current = undoRedo.takeSnapshot;
  }, [undoRedo.takeSnapshot]);

  // Custom nodes change handler to snap lanes in pool
  const handleNodesChange = useCallbackReact((changes: any[]) => {
    // First apply the changes normally
    onNodesChange(changes);

    // Check if any lane was moved
    const movedLaneChange = changes.find(
      (change: any) => change.type === 'position' && change.dragging === false
    );

    if (movedLaneChange) {
      setNodes((nds) => {
        const movedNode = nds.find(n => n.id === movedLaneChange.id);
        
        // Only process lanes
        if (!movedNode || movedNode.type !== 'lane' || !movedNode.parentNode) {
          return nds;
        }

        const pool = nds.find(n => n.id === movedNode.parentNode);
        if (!pool) return nds;

        // Get all lanes in this pool
        const lanesInPool = nds.filter(n => 
          n.parentNode === pool.id && n.type === 'lane'
        ).sort((a, b) => a.position.y - b.position.y);

        if (lanesInPool.length <= 1) return nds;

        const poolHeight = (pool.style?.height as number) || 300;
        const POOL_HEADER_WIDTH = 32;
        const poolWidth = (pool.style?.width as number) || 600;
        const laneWidth = poolWidth - POOL_HEADER_WIDTH;
        const evenHeight = poolHeight / lanesInPool.length;

        // Redistribute lanes evenly
        return nds.map(n => {
          if (n.parentNode === pool.id && n.type === 'lane') {
            const index = lanesInPool.findIndex(l => l.id === n.id);
            return {
              ...n,
              position: {
                x: POOL_HEADER_WIDTH,
                y: index * evenHeight,
              },
              style: {
                ...n.style,
                width: laneWidth,
                height: evenHeight,
              },
            };
          }
          return n;
        });
      });
    }
  }, [onNodesChange, setNodes]);

  // Simulation hook
  const simulation = useSimulation({
    nodes,
    edges,
    isActive: isSimulationMode,
  });

  // Version Control hook
  const versionControl = useVersionControl({
    diagramId: diagram?.id || 'diagram-1',
    currentNodes: nodes,
    currentEdges: edges,
    currentUser: {
      id: 'user-1',
      name: 'Business Analyst',
    },
    onRestore: (restoredNodes, restoredEdges) => {
      setNodes(restoredNodes);
      setEdges(restoredEdges);
    },
  });

  // Mock team members data
  const teamMembers: TeamMember[] = [
    {
      id: "user-1",
      name: "Business Analyst",
      email: "ba@company.com",
      role: "Business Analyst",
    },
    {
      id: "user-2",
      name: "Tech Lead",
      email: "techlead@company.com",
      role: "Technical Lead",
    },
    {
      id: "user-3",
      name: "Product Owner",
      email: "po@company.com",
      role: "Product Owner",
    },
    {
      id: "user-4",
      name: "Developer",
      email: "dev@company.com",
      role: "Developer",
    },
  ];

  // Handle edge label change
  const handleEdgeLabelChange = useCallbackReact(
    (edgeId: string, newLabel: string) => {
      setEdges((eds) =>
        eds.map((e) => {
          if (e.id === edgeId) {
            return { ...e, data: { ...e.data, label: newLabel } };
          }
          return e;
        }),
      );
    },
    [setEdges],
  );

  // Handle reset trigger for edge edit mode
  const handleResetTrigger = useCallbackReact(
    (edgeId: string) => {
      setEdges((eds) =>
        eds.map((e) => {
          if (e.id === edgeId) {
            return {
              ...e,
              data: {
                ...e.data,
                triggerEdit: false,
              },
            };
          }
          return e;
        }),
      );
    },
    [setEdges],
  );

  // Initialize with a start node
  useEffect(() => {
    if (diagram && !diagram.data) {
      setNodes([
        {
          id: "start-1",
          type: "startEvent",
          position: { x: 250, y: 100 },
          data: { label: "Bắt đầu" },
        },
      ]);
    } else if (diagram?.data) {
      setNodes(diagram.data.nodes || []);
      // Convert edges to use editable type and add label handler
      const convertedEdges = (diagram.data.edges || []).map((edge: Edge) => ({
        ...edge,
        type: edge.type === 'smoothstep' || !edge.type ? 'editable' : edge.type,
        data: {
          ...edge.data,
          onLabelChange: handleEdgeLabelChange,
          onResetTrigger: handleResetTrigger,
        },
      }));
      setEdges(convertedEdges);
    }
  }, [diagram, handleEdgeLabelChange, handleResetTrigger, setNodes, setEdges]);

  // Auto-save logic
  useEffect(() => {
    if (hasUnsavedChanges) {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
      autoSaveTimerRef.current = setTimeout(() => {
        handleSave();
        toast.success("Đã tự động lưu");
      }, 30000); // 30 seconds
    }
    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [hasUnsavedChanges, nodes, edges]);

  // Track changes
  useEffect(() => {
    if (nodes.length > 0 || edges.length > 0) {
      setHasUnsavedChanges(true);
      // Take snapshot for undo/redo
      takeSnapshotRef.current(nodes, edges);
    }
  }, [nodes, edges]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input/textarea
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      // Ctrl+Z / Cmd+Z - Undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        const previousState = undoRedo.undo();
        if (previousState) {
          setNodes(previousState.nodes);
          setEdges(previousState.edges);
          toast.success('Đã hoàn tác');
        } else {
          toast.error('Không còn hành động để hoàn tác');
        }
      }

      // Ctrl+Y / Cmd+Shift+Z - Redo
      if (
        ((e.ctrlKey || e.metaKey) && e.key === 'y') ||
        ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'z')
      ) {
        e.preventDefault();
        const nextState = undoRedo.redo();
        if (nextState) {
          setNodes(nextState.nodes);
          setEdges(nextState.edges);
          toast.success('Đã làm lại');
        } else {
          toast.error('Không còn hành động để làm lại');
        }
      }

      // C key - Toggle comment mode
      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setIsCommentMode((prev) => {
          const newMode = !prev;
          if (newMode) {
            toast.success('Đã bật chế độ comment (nhấn C để tắt)');
          } else {
            toast.info('Đã tắt chế độ comment');
          }
          return newMode;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undoRedo, setNodes, setEdges]);

  const onConnect = useCallbackReact(
    (params: Connection) =>
      setEdges((eds) =>
        addEdge(
          { 
            ...params, 
            type: "editable",
            animated: false,
            style: { stroke: '#64748b', strokeWidth: 2 },
            markerEnd: {
              type: 'arrowclosed',
              color: '#64748b',
              width: 20,
              height: 20,
            },
            data: {
              label: '',
              onLabelChange: handleEdgeLabelChange,
              onResetTrigger: handleResetTrigger,
            },
          },
          eds,
        ),
      ),
    [setEdges, handleEdgeLabelChange, handleResetTrigger],
  );

  const handleSave = useCallbackReact(() => {
    onSave({ nodes, edges });
    setHasUnsavedChanges(false);
  }, [nodes, edges, onSave]);

  const onNodeContextMenu = useCallbackReact(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        node,
      });
    },
    [],
  );

  const onPaneClick = useCallbackReact(() => {
    setContextMenu(null);
    setSelectedNode(null);
    setQuickConnectNode(null);
  }, []);

  const onNodeClick = useCallbackReact(
    (event: React.MouseEvent, node: Node) => {
      // Clear any pending single-click timer
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
      }

      // Don't show quick connect in simulation mode
      if (isSimulationMode) {
        setSelectedNode(node);
        setContextMenu(null);
        setQuickConnectNode(null);
        return;
      }

      // Don't show quick connect for text notes
      if (node.type === 'text') {
        setQuickConnectNode(null);
        return;
      }

      // Wait to see if this is a double-click
      clickTimerRef.current = setTimeout(() => {
        // Single click confirmed - show Quick Connect Panel
        setContextMenu(null);
        
        // Don't show quick connect for pools
        if (node.type === 'pool') {
          setQuickConnectNode(null);
          return;
        }

        const suggestions = getNodeSuggestions(node.type || 'task');
        
        if (suggestions.length === 0) {
          setQuickConnectNode(null);
          return;
        }

        // Calculate position for panel (to the right of node)
        if (!reactFlowInstance) return;

        const nodeWidth = (node.style?.width as number) || 100;
        const screenPos = reactFlowInstance.flowToScreenPosition({
          x: node.position.x + nodeWidth + 50,
          y: node.position.y + ((node.style?.height as number) || 100) / 2,
        });

        setQuickConnectNode({
          node,
          position: screenPos,
        });
      }, 250); // Wait 250ms for potential double-click
    },
    [isSimulationMode, reactFlowInstance],
  );

  const onNodeDoubleClick = useCallbackReact(
    (event: React.MouseEvent, node: Node) => {
      // Clear single-click timer
      if (clickTimerRef.current) {
        clearTimeout(clickTimerRef.current);
        clickTimerRef.current = undefined;
      }

      // Don't show properties panel for text notes
      if (node.type === 'text') {
        return;
      }

      // Double click - show Properties Panel
      setSelectedNode(node);
      setContextMenu(null);
      setQuickConnectNode(null);
    },
    [],
  );

  const onEdgeDoubleClick = useCallbackReact(
    (event: React.MouseEvent, edge: Edge) => {
      event.stopPropagation();
      // Trigger edit mode for this edge
      setEdges((eds) =>
        eds.map((e) => {
          if (e.id === edge.id) {
            return {
              ...e,
              data: {
                ...e.data,
                triggerEdit: true,
              },
            };
          }
          return e;
        }),
      );
    },
    [setEdges],
  );

  const handleQuickConnect = useCallbackReact(
    (nodeType: string) => {
      if (!quickConnectNode) return;

      const sourceNode = quickConnectNode.node;
      const defaultSize = getDefaultNodeSize(nodeType);
      
      // Calculate smart position for new node - always free placement
      const newPosition = calculateNewNodePosition(
        sourceNode,
        nodeType,
        nodes
      );

      // All nodes (except pool/lane) are free with high z-index
      let zIndex = 100; // High z-index so they always appear above pools/lanes

      // Create new node with free placement
      const newNode: Node = {
        id: `${nodeType}-${Date.now()}`,
        type: nodeType,
        position: newPosition,
        data: { label: getDefaultNodeLabel(nodeType) },
        style: {
          width: defaultSize.width,
          height: defaultSize.height,
        },
        zIndex,
      };

      // Create connecting edge
      const newEdge: Edge = {
        id: `edge-${sourceNode.id}-${newNode.id}`,
        source: sourceNode.id,
        target: newNode.id,
        type: 'editable',
        animated: false,
        style: { stroke: '#64748b', strokeWidth: 2 },
        markerEnd: {
          type: 'arrowclosed',
          color: '#64748b',
          width: 20,
          height: 20,
        },
        data: {
          label: '',
          onLabelChange: handleEdgeLabelChange,
          onResetTrigger: handleResetTrigger,
        },
      };

      // Update state
      setNodes((nds) => [...nds, newNode]);
      setEdges((eds) => [...eds, newEdge]);
      setQuickConnectNode(null);
      
      toast.success(`Đã thêm ${getDefaultNodeLabel(nodeType)}`);
    },
    [quickConnectNode, nodes, setNodes, setEdges, handleEdgeLabelChange, handleResetTrigger],
  );

  const handleDeleteNode = (nodeId: string) => {
    setNodes((nds) => nds.filter((n) => n.id !== nodeId));
    setEdges((eds) =>
      eds.filter(
        (e) => e.source !== nodeId && e.target !== nodeId,
      ),
    );
    setContextMenu(null);
    if (selectedNode?.id === nodeId) {
      setSelectedNode(null);
    }
  };

  const handleDuplicateNode = (node: Node) => {
    const newNode = {
      ...node,
      id: `${node.type}-${Date.now()}`,
      position: {
        x: node.position.x + 50,
        y: node.position.y + 50,
      },
    };
    setNodes((nds) => [...nds, newNode]);
    setContextMenu(null);
  };

  const handleChangeNodeType = (
    nodeId: string,
    newType: string,
  ) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === nodeId) {
          return { ...n, type: newType };
        }
        return n;
      }),
    );
    setContextMenu(null);
  };

  const handleUpdateNodeData = (
    nodeId: string,
    newData: any,
  ) => {
    setNodes((nds) =>
      nds.map((n) => {
        if (n.id === nodeId) {
          return { ...n, data: { ...n.data, ...newData } };
        }
        return n;
      }),
    );
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const type = event.dataTransfer.getData(
      "application/reactflow",
    );
    if (!type) return;

    if (!reactFlowInstance) return;

    const position = reactFlowInstance.screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });

    const defaultSizes: Record<
      string,
      { width: number; height: number }
    > = {
      pool: { width: 600, height: 300 },
      lane: { width: 500, height: 200 },
      userTask: { width: 180, height: 100 },
      serviceTask: { width: 180, height: 100 },
      startEvent: { width: 60, height: 60 },
      endEvent: { width: 60, height: 60 },
      exclusiveGateway: { width: 80, height: 80 },
      parallelGateway: { width: 80, height: 80 },
      text: { width: 200, height: 120 },
    };

    // Check if dropping Lane - must be inside a Pool
    if (type === 'lane') {
      const parentPool = nodes.find(node => {
        if (node.type !== 'pool') return false;
        const nodeWidth = node.style?.width || defaultSizes.pool.width;
        const nodeHeight = node.style?.height || defaultSizes.pool.height;
        return (
          position.x >= node.position.x &&
          position.x <= node.position.x + (nodeWidth as number) &&
          position.y >= node.position.y &&
          position.y <= node.position.y + (nodeHeight as number)
        );
      });

      if (!parentPool) {
        toast.error("Lane phải nằm trong Pool. Vui lòng tạo Pool trước!");
        return;
      }

      // Get pool dimensions
      const poolWidth = (parentPool.style?.width as number) || defaultSizes.pool.width;
      const poolHeight = (parentPool.style?.height as number) || defaultSizes.pool.height;
      const POOL_HEADER_WIDTH = 32; // Width of pool's left header (w-8 = 32px)
      
      // Find all existing lanes in this pool
      const existingLanes = nodes.filter(n => 
        n.parentNode === parentPool.id && n.type === 'lane'
      );
      
      // Calculate lane dimensions
      const laneWidth = poolWidth - POOL_HEADER_WIDTH; // Full width minus pool header
      const laneHeight = existingLanes.length > 0 
        ? poolHeight / (existingLanes.length + 1) // Divide equally
        : poolHeight; // Full height if first lane
      
      // Calculate Y position - stack lanes vertically
      const totalExistingHeight = existingLanes.reduce((sum, lane) => {
        return sum + ((lane.style?.height as number) || 0);
      }, 0);
      
      // Snap to position: start after pool header, stack below existing lanes
      const snappedPosition = {
        x: POOL_HEADER_WIDTH, // Start right after pool header
        y: totalExistingHeight, // Stack below existing lanes
      };

      // If there are existing lanes, resize them to fit evenly
      if (existingLanes.length > 0) {
        const newEvenHeight = poolHeight / (existingLanes.length + 1);
        
        // Update existing lanes to resize and reposition
        setNodes((nds) => nds.map(n => {
          if (n.parentNode === parentPool.id && n.type === 'lane') {
            const currentIndex = existingLanes.findIndex(l => l.id === n.id);
            return {
              ...n,
              position: {
                x: POOL_HEADER_WIDTH,
                y: currentIndex * newEvenHeight,
              },
              style: {
                ...n.style,
                width: laneWidth,
                height: newEvenHeight,
              },
            };
          }
          return n;
        }));
      }

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type,
        position: snappedPosition,
        data: { label: getDefaultLabel(type) },
        parentNode: parentPool.id,
        extent: 'parent',
        style: {
          width: laneWidth,
          height: existingLanes.length > 0 ? poolHeight / (existingLanes.length + 1) : laneHeight,
        },
        zIndex: 5, // Lane above Pool but below other elements
      };

      setNodes((nds) => [...nds, newNode]);
      toast.success("Đã thêm Lane vào Pool");
      return;
    }

    // For all other nodes (tasks, gateways, events, text) - free placement with high z-index
    // They are NOT locked inside pools/lanes, just displayed on top
    let zIndex = 100; // High z-index so they always appear above pools/lanes
    
    // Set specific z-index based on type
    if (type === 'pool') {
      zIndex = 1; // Pools at bottom
    } else if (type === 'text') {
      zIndex = 150; // Text notes on top of everything
    }

    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type,
      position: position,
      data: { label: getDefaultLabel(type) },
      ...(defaultSizes[type] && {
        style: {
          width: defaultSizes[type].width,
          height: defaultSizes[type].height,
        },
      }),
      zIndex,
    };

    setNodes((nds) => [...nds, newNode]);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const getDefaultLabel = (type: string): string => {
    const labels: Record<string, string> = {
      pool: "Pool",
      lane: "Lane",
      startEvent: "Bắt đầu",
      endEvent: "Kết thúc",
      userTask: "User Task",
      serviceTask: "Service Task",
      exclusiveGateway: "XOR Gateway",
      parallelGateway: "AND Gateway",
    };
    return labels[type] || "Node";
  };

  const handleTextToDiagram = (
    generatedNodes: Node[],
    generatedEdges: Edge[],
  ) => {
    setNodes(generatedNodes);
    setEdges(generatedEdges);
    setIsTextToDiagramOpen(false);
    toast.success("Đã tạo sơ đồ từ mô tả");
  };

  const handlePanToComment = (x: number, y: number) => {
    if (reactFlowInstance) {
      reactFlowInstance.setCenter(x, y, { zoom: 1.5, duration: 800 });
    }
  };

  // Version Control Handlers
  const handleSaveVersion = (tag: string, description?: string) => {
    const version = versionControl.saveVersion(tag, description);
    toast.success(`Đã lưu phiên bản ${version.version}`);
  };

  const handleRestoreVersion = (versionId: string) => {
    versionControl.restoreVersion(versionId);
    setIsVersionHistoryOpen(false);
    toast.success('Đã khôi phục phiên bản');
  };

  const handleCompareVersions = (versionAId: string, versionBId: string) => {
    const versionA = versionControl.versions.find(v => v.id === versionAId);
    const versionB = versionControl.versions.find(v => v.id === versionBId);
    
    if (!versionA || !versionB) {
      toast.error('Không tìm thấy phiên bản');
      return;
    }

    const diff = versionControl.compareVersions(versionAId, versionBId);
    
    if (!diff) {
      toast.error('Không thể so sánh phiên bản');
      return;
    }

    setVersionCompareState({
      isComparing: true,
      versionA,
      versionB,
      diff,
    });
  };

  // Template Library Handler
  const handleApplyTemplate = (template: BPMNTemplate) => {
    // Apply template with replace mode (always replace for simplicity)
    const { nodes: templateNodes, edges: templateEdges } = applyTemplate(template, {
      mode: 'replace',
    });

    setNodes(templateNodes);
    setEdges(templateEdges);
    setIsTemplateLibraryOpen(false);
    
    toast.success(`Đã áp dụng template "${template.name}"`);
  };

  // Get node position for tooltip
  const getNodeScreenPosition = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node || !reactFlowInstance) return { x: 0, y: 0 };
    
    const { x, y } = reactFlowInstance.flowToScreenPosition({
      x: node.position.x + ((node.style?.width as number) || 100) / 2,
      y: node.position.y,
    });
    
    return { x, y };
  };

  // Handle Fit View - center and fit all nodes
  const handleFitView = useCallbackReact(() => {
    if (reactFlowInstance) {
      reactFlowInstance.fitView({ 
        padding: 0.2, 
        duration: 800,
        maxZoom: 1.5,
      });
      toast.success('Đã về trung tâm');
    }
  }, [reactFlowInstance]);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header - Figma-style 3-zone layout */}
      <div className="bg-white/90 backdrop-blur-xl border-b border-gray-200/50 px-6 py-3 flex items-center justify-between shadow-sm">
        {/* Left: Back Button + Diagram Info */}
        <div className="flex items-center gap-3 flex-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="hover:bg-gray-100 text-gray-700 h-8 w-8 flex-shrink-0"
            title="Quay lại Dashboard"
          >
            <ArrowLeft className="size-4" />
          </Button>
          
          <div className="h-8 w-px bg-gray-300"></div>
          
          {/* Diagram Name & Location Info */}
          <div className="flex flex-col gap-0.5 min-w-0">
            <h2 className="text-gray-900 font-medium truncate">{diagram?.name}</h2>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              {/* Diagram Type Badge */}
              <span className="bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded font-medium">
                {diagram?.type}
              </span>
              
              {/* Location Info */}
              {(folderName || projectName) && (
                <>
                  <span className="text-gray-300">•</span>
                  <div className="flex items-center gap-1 truncate">
                    {folderName && (
                      <>
                        <Folder className="size-3 flex-shrink-0" />
                        <span className="truncate">{folderName}</span>
                      </>
                    )}
                    {folderName && projectName && (
                      <ChevronRight className="size-3 flex-shrink-0 text-gray-400" />
                    )}
                    {projectName && (
                      <>
                        <Home className="size-3 flex-shrink-0" />
                        <span className="truncate">{projectName}</span>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Center: Undo/Redo */}
        <div className="flex items-center gap-1 absolute left-1/2 -translate-x-1/2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              const previousState = undoRedo.undo();
              if (previousState) {
                setNodes(previousState.nodes);
                setEdges(previousState.edges);
                toast.success('Đã hoàn tác');
              } else {
                toast.error('Không còn hành động để hoàn tác');
              }
            }}
            disabled={isSimulationMode || !undoRedo.canUndo}
            className="hover:bg-gray-100 disabled:opacity-30 h-9 w-9"
            title="Hoàn tác (Ctrl+Z)"
          >
            <Undo2 className="size-4 text-gray-700" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              const nextState = undoRedo.redo();
              if (nextState) {
                setNodes(nextState.nodes);
                setEdges(nextState.edges);
                toast.success('Đã làm lại');
              } else {
                toast.error('Không còn hành động để làm lại');
              }
            }}
            disabled={isSimulationMode || !undoRedo.canRedo}
            className="hover:bg-gray-100 disabled:opacity-30 h-9 w-9"
            title="Làm lại (Ctrl+Y)"
          >
            <Redo2 className="size-4 text-gray-700" />
          </Button>
        </div>

        {/* Right: Icon-only Buttons + Save */}
        <div className="flex items-center gap-1 flex-1 justify-end">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsTemplateLibraryOpen(!isTemplateLibraryOpen)}
            disabled={isSimulationMode}
            className={isTemplateLibraryOpen
              ? "bg-orange-100 hover:bg-orange-200 text-orange-600"
              : "hover:bg-gray-100 text-gray-700 disabled:opacity-50"
            }
            title="Templates"
          >
            <Library className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsTextToDiagramOpen(true)}
            disabled={isSimulationMode}
            className="hover:bg-gray-100 text-gray-700 disabled:opacity-50"
            title="Tạo bằng AI"
          >
            <Sparkles className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsVersionHistoryOpen(!isVersionHistoryOpen)}
            disabled={isSimulationMode}
            className={isVersionHistoryOpen
              ? "bg-orange-100 hover:bg-orange-200 text-orange-600"
              : "hover:bg-gray-100 text-gray-700 disabled:opacity-50"
            }
            title="Version History"
          >
            <History className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (simulation.totalSteps === 0) {
                toast.error("Sơ đồ cần có ít nhất một Start Event và End Event để mô phỏng");
                return;
              }
              setIsSimulationMode(!isSimulationMode);
              if (!isSimulationMode) {
                toast.success("Bắt đầu chế độ mô phỏng");
              } else {
                simulation.reset();
                toast.info("Đã tắt chế độ mô phỏng");
              }
            }}
            className={isSimulationMode 
              ? "bg-orange-100 hover:bg-orange-200 text-orange-600" 
              : "hover:bg-gray-100 text-gray-700"
            }
            title={isSimulationMode ? 'Đang mô phỏng' : 'Mô phỏng'}
          >
            <Play className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsExportDialogOpen(true)}
            disabled={isSimulationMode}
            className="hover:bg-gray-100 text-gray-700 disabled:opacity-50"
            title="Xuất"
          >
            <Download className="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            disabled={isSimulationMode}
            className="hover:bg-gray-100 text-gray-700 disabled:opacity-50"
            title="Chia sẻ"
          >
            <Share2 className="size-4" />
          </Button>

          <div className="h-6 w-px bg-gray-300 mx-1"></div>

          <Button
            size="sm"
            onClick={handleSave}
            disabled={isSimulationMode}
            className="bg-orange-500 hover:bg-orange-600 shadow-md hover:shadow-lg transition-all disabled:opacity-50"
          >
            <Save className="size-4 mr-2" />
            {hasUnsavedChanges ? "Lưu *" : "Đã lưu"}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Palette */}
        <Palette />

        {/* Canvas */}
        <div
          className="flex-1 relative"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={handleNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeContextMenu={onNodeContextMenu}
            onPaneClick={onPaneClick}
            onNodeClick={onNodeClick}
            onNodeDoubleClick={onNodeDoubleClick}
            onEdgeDoubleClick={onEdgeDoubleClick}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            fitView
            snapToGrid
            snapGrid={[15, 15]}
          >
            <Controls className="!bg-white/90 !backdrop-blur-xl !border-gray-200 !shadow-lg !rounded-xl" />
            
            {/* Custom Fit View Button */}
            <div className="absolute left-[10px] bottom-[140px] z-10">
              <Button
                variant="outline"
                size="icon"
                onClick={handleFitView}
                className="bg-white/90 backdrop-blur-xl border-gray-200 shadow-lg rounded-xl hover:bg-gray-50 hover:border-orange-500 transition-all w-8 h-8"
                title="Về trung tâm (Fit View)"
              >
                <Maximize2 className="size-4 text-gray-700" />
              </Button>
            </div>
            
            <MiniMap
              nodeColor={(node) => {
                switch (node.type) {
                  case "pool":
                    return "#f97316";
                  case "lane":
                    return "#fb923c";
                  case "startEvent":
                    return "#22c55e";
                  case "endEvent":
                    return "#ef4444";
                  case "userTask":
                    return "#3b82f6";
                  case "serviceTask":
                    return "#8b5cf6";
                  case "exclusiveGateway":
                  case "parallelGateway":
                    return "#f59e0b";
                  default:
                    return "#6b7280";
                }
              }}
              className="!bg-white/90 !backdrop-blur-xl !border !border-gray-200 !rounded-xl !shadow-lg"
            />
            <Background
              variant={BackgroundVariant.Dots}
              gap={15}
              size={1}
              color="#d1d5db"
            />
          </ReactFlow>

          {contextMenu && (
            <ContextMenu
              x={contextMenu.x}
              y={contextMenu.y}
              node={contextMenu.node}
              onDelete={handleDeleteNode}
              onDuplicate={handleDuplicateNode}
              onChangeType={handleChangeNodeType}
              onClose={() => setContextMenu(null)}
            />
          )}

          {/* Commenting System */}
          <CommentingSystem
            diagramId={diagram?.id || 'diagram-1'}
            currentUserId="user-1"
            teamMembers={teamMembers}
            onPanToComment={handlePanToComment}
            isCommentModeActive={isCommentMode}
          />

          {/* Quick Connect Panel */}
          {quickConnectNode && !isSimulationMode && (
            <QuickConnectPanel
              position={quickConnectNode.position}
              suggestions={getNodeSuggestions(quickConnectNode.node.type || 'task')}
              onSelectNode={handleQuickConnect}
              onClose={() => setQuickConnectNode(null)}
            />
          )}
        </div>

        {/* Properties Panel */}
        {selectedNode && (
          <PropertiesPanel
            node={selectedNode}
            onUpdateNode={handleUpdateNodeData}
            onClose={() => setSelectedNode(null)}
          />
        )}

        {/* Version History Panel */}
        {isVersionHistoryOpen && (
          <VersionHistoryPanel
            versions={versionControl.versions}
            isAutoSaveEnabled={versionControl.isAutoSaveEnabled}
            onClose={() => setIsVersionHistoryOpen(false)}
            onSaveVersion={handleSaveVersion}
            onRestoreVersion={handleRestoreVersion}
            onCompareVersions={handleCompareVersions}
            onToggleAutoSave={versionControl.setIsAutoSaveEnabled}
          />
        )}

        {/* Template Library Panel */}
        {isTemplateLibraryOpen && (
          <TemplateLibraryPanel
            onClose={() => setIsTemplateLibraryOpen(false)}
            onApplyTemplate={handleApplyTemplate}
          />
        )}
      </div>

      {/* Dialogs */}
      <TextToDiagramDialog
        isOpen={isTextToDiagramOpen}
        onClose={() => setIsTextToDiagramOpen(false)}
        onGenerate={handleTextToDiagram}
      />

      <ExportDialog
        isOpen={isExportDialogOpen}
        onClose={() => setIsExportDialogOpen(false)}
        nodes={nodes}
        edges={edges}
        diagramName={diagram?.name || "diagram"}
      />

      {/* Simulation Control Panel */}
      {isSimulationMode && (
        <>
          <SimulationControlPanel
            isPlaying={simulation.isPlaying}
            currentStep={simulation.currentStep}
            totalSteps={simulation.totalSteps}
            speed={simulation.speed}
            onPlay={simulation.play}
            onPause={simulation.pause}
            onStepForward={simulation.stepForward}
            onStepBackward={simulation.stepBackward}
            onReset={simulation.reset}
            onSpeedChange={simulation.setSpeed}
            onClose={() => {
              setIsSimulationMode(false);
              simulation.reset();
            }}
            currentStepName={simulation.currentStepData?.nodeName}
          />

          {/* Simulation Tooltip */}
          {simulation.currentNodeId && simulation.currentStepData && (
            <SimulationTooltip
              stepNumber={simulation.currentStep}
              stepName={simulation.currentStepData.nodeName}
              description={simulation.currentStepData.description || ''}
              position={getNodeScreenPosition(simulation.currentNodeId)}
              nodeType={simulation.currentStepData.nodeType}
            />
          )}
        </>
      )}

      {/* Version Compare View */}
      {versionCompareState.isComparing && versionCompareState.versionA && versionCompareState.versionB && versionCompareState.diff && (
        <VersionCompareView
          versionA={versionCompareState.versionA}
          versionB={versionCompareState.versionB}
          diff={versionCompareState.diff}
          onClose={() => setVersionCompareState({
            isComparing: false,
            versionA: null,
            versionB: null,
            diff: null,
          })}
        />
      )}
    </div>
  );
}