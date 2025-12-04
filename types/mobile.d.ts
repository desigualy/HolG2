/* types/mobile.d.ts */

export type MobileTip = {
  id: string;
  title: string;
  icon: string;
  description: string;
  steps: string[];
  note?: string;
  resonanceLevel?: number;
};
