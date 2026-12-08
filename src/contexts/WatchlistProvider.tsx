import {
  useCallback,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { WatchlistContext } from "./WatchlistContext";
import { analytics } from "../services/analytics";
import { addToWatchlist, getWatchlist, removeFromWatchlist } from "../api/user";
import { useAuth } from "../contexts/AuthContext";

const EMPTY_MOVIE_IDS: number[] = [];
const WATCHLIST_QUERY_KEY = ["watchlist"] as const;

export const WatchlistProvider = ({ children }: PropsWithChildren) => {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [hasAuthError, setHasAuthError] = useState(false);

  const { data: fetchedMovieIds } = useQuery({
    queryKey: WATCHLIST_QUERY_KEY,
    queryFn: async () => {
      const response = await getWatchlist();
      return response.map((movie) => movie.id);
    },
    enabled: isAuthenticated,
  });

  const movieIds = isAuthenticated
    ? (fetchedMovieIds ?? EMPTY_MOVIE_IDS)
    : EMPTY_MOVIE_IDS;

  const {
    mutate: toggleWatchlistMovie,
    isError: isMutationError,
    reset: resetMutationError,
  } = useMutation({
    mutationFn: async ({
      movieId,
      exists,
    }: {
      movieId: number;
      exists: boolean;
    }) => {
      if (exists) {
        await removeFromWatchlist(movieId);
      } else {
        await addToWatchlist(movieId);
      }
      return { movieId, exists };
    },
    onMutate: async ({ movieId, exists }) => {
      await queryClient.cancelQueries({ queryKey: WATCHLIST_QUERY_KEY });

      const previousIds =
        queryClient.getQueryData<number[]>(WATCHLIST_QUERY_KEY) ??
        EMPTY_MOVIE_IDS;
      const nextIds = exists
        ? previousIds.filter((id) => id !== movieId)
        : [...previousIds, movieId];

      queryClient.setQueryData<number[]>(WATCHLIST_QUERY_KEY, nextIds);
    },
    onSuccess: ({ movieId, exists }) => {
      analytics.track(exists ? "watchlist_remove" : "watchlist_add", {
        movie_id: movieId,
      });
    },
    onError: (error, { movieId, exists }) => {
      console.error("Watchlist API error:", error);
      const currentIds =
        queryClient.getQueryData<number[]>(WATCHLIST_QUERY_KEY) ??
        EMPTY_MOVIE_IDS;
      const rolledBackIds = exists
        ? currentIds.includes(movieId)
          ? currentIds
          : [...currentIds, movieId]
        : currentIds.filter((id) => id !== movieId);

      queryClient.setQueryData<number[]>(WATCHLIST_QUERY_KEY, rolledBackIds);
    },
  });

  const toggleMovie = useCallback(
    (movieId: number) => {
      if (!isAuthenticated) {
        setHasAuthError(true);
        return false;
      }

      setHasAuthError(false);
      resetMutationError();

      const currentIds =
        queryClient.getQueryData<number[]>(WATCHLIST_QUERY_KEY) ?? movieIds;
      const exists = currentIds.includes(movieId);

      toggleWatchlistMovie({ movieId, exists });
      return true;
    },
    [
      isAuthenticated,
      movieIds,
      queryClient,
      resetMutationError,
      toggleWatchlistMovie,
    ],
  );

  const hasError = isAuthenticated ? isMutationError : hasAuthError;

  const value = useMemo(
    () => ({ movieIds, hasError, toggleMovie }),
    [movieIds, hasError, toggleMovie],
  );

  return (
    <WatchlistContext.Provider value={value}>
      {children}
    </WatchlistContext.Provider>
  );
};