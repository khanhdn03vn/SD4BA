import { useCallback, useRef, useState } from 'react';
import { Node, Edge } from 'reactflow';

interface HistoryState {
  nodes: Node[];
  edges: Edge[];
}

interface UseUndoRedoProps {
  maxHistorySize?: number;
}

export function useUndoRedo({ maxHistorySize = 50 }: UseUndoRedoProps = {}) {
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const isApplyingHistory = useRef(false);

  const takeSnapshot = useCallback((nodes: Node[], edges: Edge[]) => {
    // Don't take snapshot if we're applying history
    if (isApplyingHistory.current) {
      return;
    }

    setHistory((prev) => {
      // Remove any future history if we're not at the end
      const newHistory = prev.slice(0, currentIndex + 1);
      
      // Check if current state is different from last snapshot
      const lastState = newHistory[newHistory.length - 1];
      if (lastState) {
        const nodesEqual = JSON.stringify(lastState.nodes) === JSON.stringify(nodes);
        const edgesEqual = JSON.stringify(lastState.edges) === JSON.stringify(edges);
        if (nodesEqual && edgesEqual) {
          return prev; // No change, don't add duplicate
        }
      }
      
      // Add new snapshot
      const updatedHistory = [...newHistory, { 
        nodes: JSON.parse(JSON.stringify(nodes)), 
        edges: JSON.parse(JSON.stringify(edges))
      }];
      
      // Limit history size
      const finalHistory = updatedHistory.length > maxHistorySize 
        ? updatedHistory.slice(1) 
        : updatedHistory;
      
      // Update current index after state update
      setTimeout(() => {
        setCurrentIndex(finalHistory.length - 1);
      }, 0);
      
      return finalHistory;
    });
  }, [currentIndex, maxHistorySize]);

  const undo = useCallback(() => {
    if (currentIndex <= 0) return null;
    
    isApplyingHistory.current = true;
    const newIndex = currentIndex - 1;
    setCurrentIndex(newIndex);
    const state = history[newIndex];
    
    // Reset flag after applying
    setTimeout(() => {
      isApplyingHistory.current = false;
    }, 100);
    
    return state ? {
      nodes: JSON.parse(JSON.stringify(state.nodes)),
      edges: JSON.parse(JSON.stringify(state.edges))
    } : null;
  }, [currentIndex, history]);

  const redo = useCallback(() => {
    if (currentIndex >= history.length - 1) return null;
    
    isApplyingHistory.current = true;
    const newIndex = currentIndex + 1;
    setCurrentIndex(newIndex);
    const state = history[newIndex];
    
    // Reset flag after applying
    setTimeout(() => {
      isApplyingHistory.current = false;
    }, 100);
    
    return state ? {
      nodes: JSON.parse(JSON.stringify(state.nodes)),
      edges: JSON.parse(JSON.stringify(state.edges))
    } : null;
  }, [currentIndex, history]);

  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;

  const clear = useCallback(() => {
    setHistory([]);
    setCurrentIndex(-1);
  }, []);

  return {
    takeSnapshot,
    undo,
    redo,
    canUndo,
    canRedo,
    clear,
  };
}
