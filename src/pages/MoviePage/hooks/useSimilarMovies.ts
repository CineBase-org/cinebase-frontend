import { useQuery } from '@tanstack/react-query';
import { getMovies } from '../../../api/movies';
import type { MovieDetail, MovieListItem } from '../../../types';

export const useSimilarMovies = (movie: MovieDetail | null) => {
  const { data } = useQuery({
    queryKey: ['similarMovies', movie?.id],
    enabled: Boolean(movie),
    queryFn: async (): Promise<MovieListItem[]> => {
      if (!movie) return [];

      const firstPage = await getMovies({ page: 1 });
      const pageSize = firstPage.results.length;

      if (pageSize === 0) {
        return [];
      }

      const totalPages = Math.ceil(firstPage.count / pageSize);
      const randomPage = Math.floor(Math.random() * totalPages) + 1;

      const { results } =
        randomPage === 1
          ? firstPage
          : await getMovies({ page: randomPage });

      return results
        .filter((item) => item.id !== movie.id)
        .filter((item) =>
          item.genres.some((genre) =>
            movie.genres.some((g) => g.name === genre),
          ),
        )
        .sort(() => Math.random() - 0.5)
        .slice(0, 10);
    },
  });

  return data ?? [];
};
