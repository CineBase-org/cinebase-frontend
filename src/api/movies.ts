import type {
    Genre,
    MovieDetail,
    MovieListItem,
    MoviesQueryParams,
    PaginatedResponse,
    PickedMovie,
    RandomMoviePickerParams,
} from "../types";
import { apiFetch } from "./client";

export const getMovies = (params?: MoviesQueryParams) => {
    const query = new URLSearchParams();
    if (params?.page) query.set("page", String(params.page));
    if (params?.genres) query.set("genres", params.genres);
    if (params?.search) query.set("search", params.search);
    if (params?.actor !== undefined) query.set("actor", String(params.actor));

    const queryString = query.toString();
    return apiFetch<PaginatedResponse<MovieListItem>>(
        `/api/movies/${queryString ? `?${queryString}` : ""}`,
    );
};

export const getMovieById = (id: number) =>
    apiFetch<MovieDetail>(`/api/movies/${id}/`);

const randomInt = (maxExclusive: number) =>
    Math.floor(Math.random() * maxExclusive);

export const getRandomMovie = async (): Promise<MovieDetail> => {
    const firstPage = await getMovies({ page: 1 });
    const pageSize = firstPage.results.length;

    if (pageSize === 0) {
        throw new Error("No movies available");
    }

    const totalPages = Math.max(1, Math.ceil(firstPage.count / pageSize));
    const randomPage = randomInt(totalPages) + 1;

    const page =
        randomPage === 1 ? firstPage : await getMovies({ page: randomPage });
    const candidate = page.results[randomInt(page.results.length)];

    return getMovieById(candidate.id);
};

export const getGenres = async (): Promise<Genre[]> => {
    const response = await apiFetch<Genre[] | { results: Genre[] }>("/api/genres/");
    return Array.isArray(response) ? response : (response?.results ?? []);
};

export const pickRandomMovie = (params?: RandomMoviePickerParams) => {
    const query = new URLSearchParams();

    if (params?.genres && params.genres.length > 0) {
        query.append("genres", params.genres.join(","));
        if (params.genreMatch) {
            query.append("genre_match", params.genreMatch);
        }
    }
    if (params?.minRating && params.minRating > 0) {
        query.append("min_rating", String(params.minRating));
    }
    if (params?.yearFrom !== undefined) {
        query.append("year_from", String(params.yearFrom));
    }
    if (params?.yearTo !== undefined) {
        query.append("year_to", String(params.yearTo));
    }

    const queryString = query.toString() ? `?${query.toString()}` : "";
    return apiFetch<PickedMovie>(`/api/movies/random/${queryString}`);
};

export const rateMovie = (movieId: number, score: number) =>
    apiFetch<void>(`/api/movies/${movieId}/rating/`, {
        method: "PUT",
        body: JSON.stringify({ score }),
    });
