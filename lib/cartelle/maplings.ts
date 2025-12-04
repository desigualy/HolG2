export interface MaplingNode {
  id: string;
  label: string;
  weight: number; // 0–1
}

export function normaliseMaplingWeight(node: MaplingNode): MaplingNode {
  return {
    ...node,
    weight: Math.max(0, Math.min(1, node.weight)),
  };
}
