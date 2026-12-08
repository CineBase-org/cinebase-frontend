import type { User, WatchlistMovie } from "../types";
import { apiFetch } from "./client";

export const getCurrentUser = () =>
  apiFetch<User>("/api/user/me/");

export const updateCurrentUser = (data: FormData) =>
  apiFetch<User>("/api/user/me/", {
    method: "PATCH",
    body: data,
  });

export const getWatchlist = () =>
  apiFetch<WatchlistMovie[]>("/api/watchlist/", {
    method: "GET",
  });

export const addToWatchlist = (movieId: number) =>
  apiFetch<void>(`/api/movies/${movieId}/watchlist/`, {
    method: "PUT",
  });

export const removeFromWatchlist = (movieId: number) =>
  apiFetch<void>(`/api/movies/${movieId}/watchlist/`, {
    method: "DELETE",
  });
