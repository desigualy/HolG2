export interface CreatePostDto {
  content(content: any): unknown;
  threadId: string;
  title: string;
  body: string;
}
