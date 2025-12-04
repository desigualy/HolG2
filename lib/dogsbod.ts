import type { DogsBodStatus, DogsBodTask } from '@/types/dogsbod';

// Simulated DogsBod-i background processor
let dogsBodState: DogsBodStatus = 'dormant';
let activeTasks: DogsBodTask[] = [];
let completedTasks: DogsBodTask[] = [];

export async function startDogsBod(options?: { 
    resonance?: number; 
    cognitiveLoad?: number 
}): Promise<{ status: DogsBodStatus }> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (dogsBodState === 'error') {
                reject(new Error('DogsBod-i is in error state'));
                return;
            }
            
            dogsBodState = 'idle';
            resolve({ status: 'idle' });
        }, 300);
    });
}

export async function pauseDogsBod(reason: string): Promise<void> {
    return new Promise(resolve => {
        setTimeout(() => {
            if (dogsBodState === 'active') {
                dogsBodState = 'paused';
            }
            resolve();
        }, 200);
    });
}

export async function resumeDogsBod(reason: string): Promise<void> {
    return new Promise(resolve => {
        setTimeout(() => {
            if (dogsBodState === 'paused') {
                dogsBodState = 'active';
            }
            resolve();
        }, 200);
    });
}

export async function stopDogsBod(mode: 'graceful' | 'immediate'): Promise<void> {
    return new Promise(resolve => {
        setTimeout(() => {
            dogsBodState = 'dormant';
            resolve();
        }, mode === 'graceful' ? 500 : 100);
    });
}

export async function getDogsBodStatus(): Promise<{ 
    status: DogsBodStatus; 
    tasks: { active: DogsBodTask[]; completed: DogsBodTask[] } 
}> {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({
                status: dogsBodState,
                tasks: {
                    active: activeTasks,
                    completed: completedTasks
                }
            });
        }, 100);
    });
}

// Task execution method
export async function executeTask(task: DogsBodTask): Promise<void> {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            // Simulate 10% failure rate
            if (Math.random() < 0.1) {
                reject(new Error('Background task failed'));
                return;
            }
            
            // Move to completed
            activeTasks = activeTasks.filter(t => t.id !== task.id);
            completedTasks.push({ ...task, status: 'completed' });
            resolve();
        }, 1000);
    });
}