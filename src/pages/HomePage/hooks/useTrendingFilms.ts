import { useQuery } from "@tanstack/react-query";
import { getMovies } from "../../../api/movies";

const TRENDING_COUNT = 14;

// The API has no dedicated "trending" endpoint, so show top-rated films
// from the first catalog page instead.
export const useTrendingFilms = () => {
    const { data, isLoading, isError } = useQuery({
        queryKey: ["trendingFilms"],
        queryFn: () => getMovies({ page: 1 }),
        select: (response) =>
            [...response.results]
                .sort((a, b) => b.vote_average - a.vote_average)
                .slice(0, TRENDING_COUNT),
    });

    return {
        films: data ?? [],
        isLoading,
        error: isError,
    };
};
