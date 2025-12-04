export interface RollbackStep {
  id: string;
  label: string;
  run: () => Promise<void> | void;
}

export interface RollbackResult {
  stepId: string;
  success: boolean;
  error?: string;
}

export async function executeRollback(
  steps: RollbackStep[],
): Promise<RollbackResult[]> {
  const results: RollbackResult[] = [];
  for (const step of steps) {
    try {
      await step.run();
      results.push({ stepId: step.id, success: true });
    } catch (err) {
      results.push({
        stepId: step.id,
        success: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return results;
}
