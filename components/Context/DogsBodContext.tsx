// components/Context/DogsBodContext.tsx
import React, { 
  createContext, 
  useContext, 
  useState, 
  useEffect, 
  useCallback, 
  useRef,
  ReactNode
} from 'react';
import { 
  EmotionalResonanceContext, 
  CognitiveLoadContext, 
  SessionContext,
  AgentEngineContext
} from '@/context';

// Local soulprint + engine helpers for DogsBod-i
const SOULPRINT_SAFE = 'pantheon:dogsbod-i:soulprint-safe';

const generateTaskId = (): string => {
  return `dogsbod-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
};

const neurodiverseDelay = (
  cognitiveLoad: number,
  minDelay = 100,
  maxDelay = 500
): number => {
  const clamped = Math.min(100, Math.max(0, cognitiveLoad));
  const factor = clamped / 100;
  return Math.round(minDelay + (maxDelay - minDelay) * factor);
};

const cognitiveThrottle = async (cognitiveLoad: number): Promise<void> => {
  const delay = neurodiverseDelay(cognitiveLoad, 50, 250);
  await new Promise(resolve => setTimeout(resolve, delay));
};

const resonanceLock = (_resonanceLevel: number | undefined | null): boolean => {
  // Hook point for mesh stability / lock-in logic
  return true;
};

const applyEmotionalPriority = (
  basePriority: number,
  emotionalState: any
): number => {
  const intensity =
    emotionalState && typeof emotionalState.intensity === 'number'
      ? emotionalState.intensity
      : 0;

  const adjusted = basePriority + Math.round(intensity / 10);
  return Math.max(1, Math.min(10, adjusted));
};

// Task types
type DogsBodTaskType = 'latency' | 'data-fetch' | 'voice-cleanup' | 'cache' | 'preventative';
type TaskStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'paused';

interface DogsBodTask {
  id: string;
  type: DogsBodTaskType;
  description: string;
  status: TaskStatus;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
  priority: number; // 1-10 scale
  emotionalWeight?: number;
  cognitiveCost: number;
  handler: () => Promise<any>;
  retries: number;
  fallback?: () => void;
}

interface DogsBodState {
  status: 'active' | 'idle' | 'overloaded' | 'fallback';
  activeTasks: number;
  completedTasks: number;
  failedTasks: number;
  queueLength: number;
  cognitiveLoadImpact: number;
  lastActivity: number;
  currentThroughput: number; // Tasks per minute
}

interface DogsBodContextType {
  state: DogsBodState;
  addTask: (task: Omit<DogsBodTask, 'id' | 'status' | 'createdAt'>) => string;
  pauseProcessing: () => void;
  resumeProcessing: () => void;
  getTaskStatus: (taskId: string) => TaskStatus;
  clearTaskQueue: () => void;
  optimizeQueue: () => void;
}

const DogsBodContext = createContext<DogsBodContextType | null>(null);

interface DogsBodProviderProps {
  children: ReactNode;
  maxQueueSize?: number;
  initialCognitiveBudget?: number;
}

export const DogsBodProvider: React.FC<DogsBodProviderProps> = ({ 
  children, 
  maxQueueSize = 50,
  initialCognitiveBudget = 100
}) => {
  // Context hooks (exported from '@/context' as hook-like functions)
  const { resonanceLevel, emotionalState } = EmotionalResonanceContext();
  const { cognitiveLoad } = CognitiveLoadContext();
  const { user } = SessionContext();
  const { triggerFallback } = AgentEngineContext();
  
  // State management
  const [state, setState] = useState<DogsBodState>({
    status: 'idle',
    activeTasks: 0,
    completedTasks: 0,
    failedTasks: 0,
    queueLength: 0,
    cognitiveLoadImpact: 0,
    lastActivity: Date.now(),
    currentThroughput: 0
  });
  
  const [taskQueue, setTaskQueue] = useState<DogsBodTask[]>([]);
  const [activeTasks, setActiveTasks] = useState<DogsBodTask[]>([]);
  const [completedTasks, setCompletedTasks] = useState<DogsBodTask[]>([]);
  const [paused, setPaused] = useState(false);
  const [cognitiveBudget, setCognitiveBudget] = useState(initialCognitiveBudget);
  
  // Refs
  const throughputHistory = useRef<number[]>([]);
  const processingTimeout = useRef<NodeJS.Timeout | null>(null);
  
  // Initialize DogsBod-i
  useEffect(() => {
    // Start processing loop
    processQueue();
    
    // Cleanup on unmount
    return () => {
      if (processingTimeout.current) clearTimeout(processingTimeout.current);
    };
  }, []);
  
  // Monitor cognitive load impact
  useEffect(() => {
    const impact = activeTasks.reduce((sum, task) => sum + task.cognitiveCost, 0);
    setState(prev => ({
      ...prev,
      cognitiveLoadImpact: impact
    }));
    
    // Trigger fallback if impact is too high
    if (impact > 30 && cognitiveLoad > 70) {
      setState(prev => ({ ...prev, status: 'overloaded' }));
      triggerFallback({ 
        type: 'CaptainFailSafe', 
        reason: 'DogsBod-i cognitive overload',
        targetAgent: 'DogsBod-i',
        user
      });
    }
  }, [activeTasks, cognitiveLoad, triggerFallback, user]);
  
  // Adjust processing based on cognitive load
  useEffect(() => {
    if (cognitiveLoad > 85) {
      setPaused(true);
      setState(prev => ({ ...prev, status: 'idle' }));
    } else if (paused && cognitiveLoad < 75) {
      setPaused(false);
      setState(prev => ({ ...prev, status: 'active' }));
      processQueue();
    }
    
    // Update cognitive budget
    const budgetRecovery = cognitiveLoad < 60 ? 0.2 : 0.05;
    setCognitiveBudget(prev => Math.min(100, prev + budgetRecovery));
  }, [cognitiveLoad, paused]);
  
  // Add task to queue
  const addTask = useCallback((task: Omit<DogsBodTask, 'id' | 'status' | 'createdAt'>): string => {
    if (state.queueLength >= maxQueueSize) {
      throw new Error('DogsBod-i queue is full');
    }
    
    const taskId = generateTaskId();
    const emotionalPriority = applyEmotionalPriority(task.priority, emotionalState);
    
    const newTask: DogsBodTask = {
      ...task,
      id: taskId,
      status: 'queued',
      createdAt: Date.now(),
      priority: emotionalPriority,
      emotionalWeight: resonanceLevel
    };
    
    setTaskQueue(prev => {
      const newQueue = [...prev, newTask];
      // Sort by priority (highest first)
      return newQueue.sort((a, b) => b.priority - a.priority);
    });
    
    setState(prev => ({
      ...prev,
      queueLength: prev.queueLength + 1,
      lastActivity: Date.now()
    }));
    
    // Ensure processing loop is running
    if (!processingTimeout.current && !paused) {
      processQueue();
    }
    
    return taskId;
  }, [state.queueLength, maxQueueSize, emotionalState, resonanceLevel, paused]);
  
  // Process task queue
  const processQueue = useCallback(async () => {
    if (processingTimeout.current) clearTimeout(processingTimeout.current);
    
    // Check pause state and cognitive budget
    if (paused || cognitiveBudget < 5 || taskQueue.length === 0) {
      setState(prev => ({
        ...prev,
        status: taskQueue.length > 0 ? 'idle' : 'active'
      }));
      return;
    }
    
    // Get next task (highest priority)
    const nextTask = taskQueue[0];
    if (!nextTask) return;
    
    // Move task to active
    setTaskQueue(prev => prev.slice(1));
    setActiveTasks(prev => [...prev, { ...nextTask, status: 'processing', startedAt: Date.now() }]);
    
    setState(prev => ({
      ...prev,
      status: 'active',
      activeTasks: prev.activeTasks + 1,
      queueLength: prev.queueLength - 1
    }));
    
    try {
      // Apply cognitive throttling
      await cognitiveThrottle(cognitiveLoad);
      
      // Apply resonance lock for stability (hook point)
      resonanceLock(resonanceLevel);
      
      // Deduct cognitive cost
      setCognitiveBudget(prev => Math.max(0, prev - nextTask.cognitiveCost));
      
      // Execute task handler
      await nextTask.handler();
      
      // Task completed successfully
      setActiveTasks(prev => prev.filter(t => t.id !== nextTask.id));
      setCompletedTasks(prev => [
        ...prev.slice(-49), // Keep only last 50 completed tasks
        { ...nextTask, status: 'completed', completedAt: Date.now() }
      ]);
      
      setState(prev => ({
        ...prev,
        activeTasks: prev.activeTasks - 1,
        completedTasks: prev.completedTasks + 1,
        lastActivity: Date.now()
      }));
      
      // Update throughput
      const now = Date.now();
      const recentTasks = completedTasks.filter(t => 
        t.completedAt && t.completedAt > now - 60000
      ).length + 1; // +1 for current task
      
      throughputHistory.current = [
        ...throughputHistory.current.slice(-4),
        recentTasks
      ];
      
      const avgThroughput = throughputHistory.current.reduce((sum, val) => sum + val, 0) / 
                           throughputHistory.current.length;
      
      setState(prev => ({
        ...prev,
        currentThroughput: Math.round(avgThroughput)
      }));
    } catch (error) {
      // Task failed
      if (nextTask.retries > 0) {
        // Retry task
        setActiveTasks(prev => prev.filter(t => t.id !== nextTask.id));
        setTaskQueue(prev => [
          ...prev,
          { 
            ...nextTask, 
            retries: nextTask.retries - 1,
            status: 'queued'
          }
        ]);
        
        setState(prev => ({
          ...prev,
          activeTasks: prev.activeTasks - 1,
          queueLength: prev.queueLength + 1
        }));
      } else {
        // Final failure
        setActiveTasks(prev => prev.filter(t => t.id !== nextTask.id));
        setCompletedTasks(prev => [
          ...prev,
          { ...nextTask, status: 'failed', completedAt: Date.now() }
        ]);
        
        // Execute fallback if available
        if (nextTask.fallback) {
          try {
            nextTask.fallback();
          } catch (fallbackError) {
            console.error('Fallback failed:', fallbackError);
          }
        }
        
        setState(prev => ({
          ...prev,
          activeTasks: prev.activeTasks - 1,
          failedTasks: prev.failedTasks + 1
        }));
      }
    } finally {
      // Schedule next processing
      const delay = neurodiverseDelay(cognitiveLoad, 100, 500);
      processingTimeout.current = setTimeout(processQueue, delay);
    }
  }, [
    taskQueue, 
    paused, 
    cognitiveBudget, 
    cognitiveLoad, 
    resonanceLevel, 
    completedTasks
  ]);
  
  // Pause processing
  const pauseProcessing = useCallback(() => {
    setPaused(true);
    setState(prev => ({ ...prev, status: 'idle' }));
    if (processingTimeout.current) {
      clearTimeout(processingTimeout.current);
      processingTimeout.current = null;
    }
  }, []);
  
  // Resume processing
  const resumeProcessing = useCallback(() => {
    if (cognitiveLoad > 85) return;
    
    setPaused(false);
    setState(prev => ({ ...prev, status: 'active' }));
    processQueue();
  }, [cognitiveLoad, processQueue]);
  
  // Get task status
  const getTaskStatus = useCallback((taskId: string): TaskStatus => {
    // Check active tasks
    const activeTask = activeTasks.find(t => t.id === taskId);
    if (activeTask) return activeTask.status;
    
    // Check completed tasks
    const completedTask = completedTasks.find(t => t.id === taskId);
    if (completedTask) return completedTask.status;
    
    // Check queue
    const queuedTask = taskQueue.find(t => t.id === taskId);
    if (queuedTask) return queuedTask.status;
    
    return 'failed'; // Default if not found
  }, [activeTasks, completedTasks, taskQueue]);
  
  // Clear task queue
  const clearTaskQueue = useCallback(() => {
    setTaskQueue([]);
    setState(prev => ({
      ...prev,
      queueLength: 0,
      lastActivity: Date.now()
    }));
  }, []);
  
  // Optimize queue based on cognitive load
  const optimizeQueue = useCallback(() => {
    if (cognitiveLoad > 80) {
      // Filter out non-critical tasks
      setTaskQueue(prev => 
        prev.filter(task => task.priority >= 7 || task.type === 'preventative')
      );
    } else {
      // Re-sort based on current emotional state
      setTaskQueue(prev => 
        [...prev].sort((a, b) => 
          applyEmotionalPriority(b.priority, emotionalState) - 
          applyEmotionalPriority(a.priority, emotionalState)
        )
      );
    }
    
    setState(prev => ({
      ...prev,
      queueLength: taskQueue.length
    }));
  }, [cognitiveLoad, emotionalState, taskQueue.length]);
  
  // Context value
  const contextValue: DogsBodContextType = {
    state,
    addTask,
    pauseProcessing,
    resumeProcessing,
    getTaskStatus,
    clearTaskQueue,
    optimizeQueue
  };
  
  return (
    <DogsBodContext.Provider value={contextValue}>
      <div data-soulprint={SOULPRINT_SAFE}>
        {children}
      </div>
    </DogsBodContext.Provider>
  );
};

export const useDogsBod = () => {
  const context = useContext(DogsBodContext);
  if (!context) {
    throw new Error('useDogsBod must be used within a DogsBodProvider');
  }
  return context;
};

export default DogsBodProvider;
