import { useQuery } from "@tanstack/react-query";
import { ApiError } from "../../../api/client";
import { getMovieById } from "../../../api/movies";

type MovieError = "not-found" | "failed" | null;

export const useMovie = (id: number) => {
    const isValidId = Number.isInteger(id) && id > 0;

    const { data, isLoading, error } = useQuery({
        queryKey: ["movie", id],
        queryFn: () => getMovieById(id),
        enabled: isValidId,
        retry: (failureCount, err) => {
            if (err instanceof ApiError && err.status === 404) return false;
            return failureCount < 3;
        },
    });

    if (!isValidId) {
        return {
            movie: null,
            isLoading: false,
            error: "not-found" as MovieError,
        };
    }

    let mappedError: MovieError = null;
    if (error) {
        mappedError =
            error instanceof ApiError && error.status === 404
                ? "not-found"
                : "failed";
    }

    return {
        movie: data ?? null,
        isLoading,
        error: mappedError,
    };
};
