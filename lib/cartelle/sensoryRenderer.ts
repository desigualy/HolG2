export interface SensoryTag {
  channel: 'audio' | 'visual' | 'touch';
  label: string;
}

export function rankSensoryTags(tags: SensoryTag[]): SensoryTag[] {
  return [...tags].sort((a, b) => a.channel.localeCompare(b.channel));
}
