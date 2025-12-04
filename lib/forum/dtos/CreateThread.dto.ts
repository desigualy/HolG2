export interface CreateThreadDto {
  content(title: string, content: any): unknown;
  title: string;
  body: string;
  categoryId?: string;
  tags?: string[];
}
