import { useState, useEffect, useCallback, useRef } from 'react';
import { Node, Edge } from 'reactflow';
import { SimulationEngine, SimulationStep } from './SimulationEngine';

interface UseSimulationProps {
  nodes: Node[];
  edges: Edge[];
  isActive: boolean;
}

interface UseSimulationReturn {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  currentNodeId: string | null;
  visitedNodes: string[];
  currentStepData: SimulationStep | null;
  speed: number;
  play: () => void;
  pause: () => void;
  reset: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  setSpeed: (speed: number) => void;
}

export function useSimulation({ nodes, edges, isActive }: UseSimulationProps): UseSimulationReturn {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [visitedNodes, setVisitedNodes] = useState<string[]>([]);
  const [speed, setSpeed] = useState(1);
  const [executionPath, setExecutionPath] = useState<SimulationStep[]>([]);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Generate execution path when nodes/edges change
  useEffect(() => {
    if (nodes.length === 0) {
      setExecutionPath([]);
      return;
    }

    const engine = new SimulationEngine(nodes, edges);
    const path = engine.generateExecutionPath();
    setExecutionPath(path.steps);
    
    // Reset simulation when path changes
    setCurrentStep(0);
    setVisitedNodes([]);
    setIsPlaying(false);
  }, [nodes, edges]);

  // Clear timer on unmount or when not active
  useEffect(() => {
    if (!isActive) {
      pause();
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isActive]);

  // Auto-play logic
  useEffect(() => {
    if (!isPlaying || !isActive) {
      return;
    }

    if (currentStep >= executionPath.length) {
      setIsPlaying(false);
      return;
    }

    const currentStepData = executionPath[currentStep];
    const executionTime = (currentStepData?.executionTime || 2000) / speed;

    timerRef.current = setTimeout(() => {
      stepForward();
    }, executionTime);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isPlaying, currentStep, executionPath, speed, isActive]);

  // Update visited nodes
  useEffect(() => {
    if (currentStep > 0 && currentStep <= executionPath.length) {
      const nodeId = executionPath[currentStep - 1]?.nodeId;
      if (nodeId && !visitedNodes.includes(nodeId)) {
        setVisitedNodes(prev => [...prev, nodeId]);
      }
    }
  }, [currentStep, executionPath]);

  const play = useCallback(() => {
    if (currentStep >= executionPath.length) {
      reset();
    }
    setIsPlaying(true);
  }, [currentStep, executionPath.length]);

  const pause = useCallback(() => {
    setIsPlaying(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    pause();
    setCurrentStep(0);
    setVisitedNodes([]);
  }, [pause]);

  const stepForward = useCallback(() => {
    setCurrentStep(prev => Math.min(prev + 1, executionPath.length));
  }, [executionPath.length]);

  const stepBackward = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
    
    // Update visited nodes
    if (currentStep > 0) {
      setVisitedNodes(prev => {
        const nodeToRemove = executionPath[currentStep - 1]?.nodeId;
        return prev.filter(id => id !== nodeToRemove);
      });
    }
  }, [currentStep, executionPath]);

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
  }, []);

  const currentNodeId = currentStep > 0 && currentStep <= executionPath.length
    ? executionPath[currentStep - 1]?.nodeId || null
    : null;

  const currentStepData = currentStep > 0 && currentStep <= executionPath.length
    ? executionPath[currentStep - 1] || null
    : null;

  return {
    currentStep,
    totalSteps: executionPath.length,
    isPlaying,
    currentNodeId,
    visitedNodes,
    currentStepData,
    speed,
    play,
    pause,
    reset,
    stepForward,
    stepBackward,
    setSpeed: handleSpeedChange,
  };
}
