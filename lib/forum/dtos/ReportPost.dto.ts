export type ReportReason =
  | 'abuse'
  | 'spam'
  | 'off_topic'
  | 'other';

export interface ReportPostDto {
  postId: string;
  reason: ReportReason;
  details?: string;
}
