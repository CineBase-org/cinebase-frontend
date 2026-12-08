import { createContext } from "react";

export interface WatchlistContextValue {
    movieIds: number[];
    hasError: boolean;
    toggleMovie: (movieId: number) => boolean;
}

export const WatchlistContext =
    createContext<WatchlistContextValue | null>(null);
