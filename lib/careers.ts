export interface CareerPosting {
  id: string;
  title: string;
  location: string;
  remote: boolean;
  createdAt: string;
}

export function sortPostingsByDate(postings: CareerPosting[]): CareerPosting[] {
  return [...postings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}
