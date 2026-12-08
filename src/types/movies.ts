export interface Genre {
  id: number;
  name: string;
}

export interface MovieListItem {
  id: number;
  title: string;
  genres: string[];
  release_date: string | null;
  vote_average: number;
  poster_path: string | null;
  trailer_url: string | null;
}

export interface MovieCastMember {
  id: number;
  person_id: number;
  name: string;
  profile_path: string | null;
  character: string;
  order: number;
}

export interface StreamingPlatform {
  id: number;
  name: string;
  logo_url: string;
}

export interface MovieDetail {
  id: number;
  title: string;
  genres: Genre[];
  cast: MovieCastMember[];
  release_date: string | null;
  overview: string;
  runtime: number | null;
  vote_average: number;
  poster_path: string | null;
  backdrop_path: string | null;
  average_rating: number;
  ratings_count: number;
  trailer_url: string | null;
  streaming_platforms: StreamingPlatform[];
}

export type PickedMovie = MovieDetail;

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface MoviesQueryParams {
  page?: number;
  genres?: string;
  search?: string;
  actor?: number | string;
}

export interface RandomMoviePickerParams {
  genres?: number[];
  genreMatch?: "any";
  minRating?: number;
  yearFrom?: number;
  yearTo?: number;
}

export interface WatchlistMovie {
  id: number;
}
