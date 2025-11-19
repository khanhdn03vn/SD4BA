import { useState, useCallback, useEffect, useRef } from 'react';
import { Node, Edge } from 'reactflow';
import { DiagramVersion, VersionDiff } from '../types/version-control';
import {
  generateVersionNumber,
  generateManualVersionNumber,
  calculateVersionDiff,
  generateChangeLogs,
} from '../utils/version-control-utils';

interface UseVersionControlProps {
  diagramId: string;
  currentNodes: Node[];
  currentEdges: Edge[];
  currentUser: {
    id: string;
    name: string;
    avatar?: string;
  };
  onRestore?: (nodes: Node[], edges: Edge[]) => void;
}

export function useVersionControl({
  diagramId,
  currentNodes,
  currentEdges,
  currentUser,
  onRestore,
}: UseVersionControlProps) {
  const [versions, setVersions] = useState<DiagramVersion[]>([]);
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(true);
  const autoSaveTimerRef = useRef<NodeJS.Timeout>();
  const lastSnapshotRef = useRef<string>('');

  // Initialize with first version
  useEffect(() => {
    if (versions.length === 0 && (currentNodes.length > 0 || currentEdges.length > 0)) {
      createVersion({
        isAutoSaved: false,
        tag: 'Phiên bản đầu tiên',
        description: 'Khởi tạo sơ đồ',
      });
    }
  }, []);

  // Auto-save logic
  useEffect(() => {
    if (!isAutoSaveEnabled) return;

    // Clear existing timer
    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    // Check if content has changed
    const currentSnapshot = JSON.stringify({
      nodes: currentNodes,
      edges: currentEdges,
    });

    if (currentSnapshot === lastSnapshotRef.current) {
      return; // No changes
    }

    // Set new timer for auto-save (60 seconds after last change)
    autoSaveTimerRef.current = setTimeout(() => {
      if (currentNodes.length > 0 || currentEdges.length > 0) {
        createVersion({
          isAutoSaved: true,
        });
      }
    }, 60000); // 60 seconds

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
      }
    };
  }, [currentNodes, currentEdges, isAutoSaveEnabled]);

  /**
   * Create a new version
   */
  const createVersion = useCallback(
    (options: {
      isAutoSaved: boolean;
      tag?: string;
      description?: string;
    }) => {
      const { isAutoSaved, tag, description } = options;

      // Calculate changes from previous version
      let changeLogs: any[] = [];
      if (versions.length > 0) {
        const previousVersion = versions[versions.length - 1];
        const tempVersion: DiagramVersion = {
          id: 'temp',
          diagramId,
          version: '0.0.0',
          timestamp: new Date(),
          author: currentUser,
          snapshot: {
            nodes: currentNodes,
            edges: currentEdges,
          },
          changes: [],
          isAutoSaved: false,
        };

        const diff = calculateVersionDiff(previousVersion, tempVersion);
        changeLogs = generateChangeLogs(diff, currentUser);
      }

      const versionNumber = isAutoSaved
        ? generateVersionNumber(versions)
        : generateManualVersionNumber(versions);

      const newVersion: DiagramVersion = {
        id: `version-${Date.now()}`,
        diagramId,
        version: versionNumber,
        tag,
        description,
        timestamp: new Date(),
        author: currentUser,
        snapshot: {
          nodes: JSON.parse(JSON.stringify(currentNodes)),
          edges: JSON.parse(JSON.stringify(currentEdges)),
        },
        changes: changeLogs,
        isAutoSaved,
      };

      setVersions(prev => [...prev, newVersion]);
      
      // Update last snapshot
      lastSnapshotRef.current = JSON.stringify({
        nodes: currentNodes,
        edges: currentEdges,
      });

      return newVersion;
    },
    [versions, currentNodes, currentEdges, currentUser, diagramId]
  );

  /**
   * Create manual version with tag
   */
  const saveVersion = useCallback(
    (tag: string, description?: string) => {
      return createVersion({
        isAutoSaved: false,
        tag,
        description,
      });
    },
    [createVersion]
  );

  /**
   * Compare two versions
   */
  const compareVersions = useCallback(
    (versionAId: string, versionBId: string): VersionDiff | null => {
      const versionA = versions.find(v => v.id === versionAId);
      const versionB = versions.find(v => v.id === versionBId);

      if (!versionA || !versionB) return null;

      return calculateVersionDiff(versionA, versionB);
    },
    [versions]
  );

  /**
   * Restore a version (rollback)
   */
  const restoreVersion = useCallback(
    (versionId: string) => {
      const version = versions.find(v => v.id === versionId);
      if (!version) return;

      onRestore?.(version.snapshot.nodes, version.snapshot.edges);

      // Create a new version for the restore action
      setTimeout(() => {
        createVersion({
          isAutoSaved: false,
          tag: `Khôi phục từ ${version.version}`,
          description: `Đã khôi phục sơ đồ về phiên bản ${version.version}${version.tag ? ` - ${version.tag}` : ''}`,
        });
      }, 100);
    },
    [versions, onRestore, createVersion]
  );

  /**
   * Delete a version
   */
  const deleteVersion = useCallback(
    (versionId: string) => {
      setVersions(prev => prev.filter(v => v.id !== versionId));
    },
    []
  );

  /**
   * Update version tag/description
   */
  const updateVersion = useCallback(
    (versionId: string, updates: { tag?: string; description?: string }) => {
      setVersions(prev =>
        prev.map(v =>
          v.id === versionId
            ? { ...v, ...updates }
            : v
        )
      );
    },
    []
  );

  return {
    versions,
    createVersion,
    saveVersion,
    compareVersions,
    restoreVersion,
    deleteVersion,
    updateVersion,
    isAutoSaveEnabled,
    setIsAutoSaveEnabled,
  };
}
