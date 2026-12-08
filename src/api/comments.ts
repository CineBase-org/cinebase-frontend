import type { Comment, CommentsResponse } from "../types";
import { apiFetch } from "./client";

export const getComments = (movieId: number): Promise<CommentsResponse> => {
  return apiFetch<CommentsResponse>(`/api/comments/?movie=${movieId}`);
};

export const postComment = (
  movieId: number,
  text: string,
): Promise<Comment> => {
  return apiFetch<Comment>(`/api/comments/`, {
    method: "POST",
    body: JSON.stringify({
      movie: movieId,
      text: text,
    }),
  });
};
