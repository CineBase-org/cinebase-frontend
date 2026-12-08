export interface Comment {
  id: number;
  movie: number;
  text: string;
  created_at: string;
  parent: number | null;
  author: string;
  likes_count: number;
  is_liked: boolean;
  author_avatar?: string;
}

export interface CommentsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Comment[];
}
