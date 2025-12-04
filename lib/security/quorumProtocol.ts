export interface QuorumConfig {
  total: number;
  required: number;
}

export function hasQuorum(votes: number, config: QuorumConfig): boolean {
  if (config.required > config.total) {
    throw new Error('Required quorum cannot exceed total participants');
  }
  return votes >= config.required;
}
