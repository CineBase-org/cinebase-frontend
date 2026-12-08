import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getMovies } from "../../api/movies";
import { getPersonById } from "../../api/people";
import { FilmList } from "../../components/FilmList";
import styles from './ActorPage.module.scss';

export const ActorPage = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const personQuery = useQuery({
    queryKey: ["person", id],
    queryFn: () => getPersonById(id!),
    enabled: Boolean(id),
  });

  const moviesQuery = useQuery({
    queryKey: ["actorMovies", id, page],
    queryFn: () => getMovies({ actor: id, page }),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });

  const person = personQuery.data ?? null;
  const movies = moviesQuery.data?.results ?? [];
  const totalCount = moviesQuery.data?.count ?? 0;
  const isLoading = personQuery.isLoading || moviesQuery.isLoading;
  const isError =
    personQuery.isError || moviesQuery.isError
      ? "Failed to load information about the actor."
      : null;

  const filmsPerPage = 14; 
  const totalPages = Math.ceil(totalCount / filmsPerPage) || 1;

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) {
      return;
    }

    const params = new URLSearchParams(searchParams);
    if (newPage === 1) {
      params.delete("page");
    } else {
      params.set("page", String(newPage));
    }
    setSearchParams(params);
  };

  if (isLoading && movies.length === 0) {
    return <div className={styles.loader}>Loading...</div>;
  }

  if (isError || !person) {
    return <div className={styles.error}>{isError || "Actor not found"}</div>;
  }

  return (
    <div className={styles.actorPageContainer}>
      <div className={styles.actorHeader}>
        {person.profile_path ? (
          <img
            src={
              person.profile_path.startsWith("http")
              ? person.profile_path
              : `https://image.tmdb.org/t/p/w500${person.profile_path}`
            }
            alt={person.name}
            className={styles.profileImage}
          />
        ) : (
          <div className={styles.noPhoto}>No Photo</div>
        )}

        <div className={styles.actorInfo}>
          <h1 className={styles.actorName}>{person.name}</h1>
          <p className={styles.moviesCount}>Films in the database: {person.movies_count}</p>
        </div>
      </div>

      <div className={styles.moviesSection}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Films featuring the actor</h2>

          {totalPages > 1 && (
            <nav className={styles.pagination} aria-label="Actor movies pagination">
              <span className={styles.paginationInfo}>
                Page {page} of {totalPages}
              </span>

              <div className={styles.paginationButtons}>
                <button
                  type="button"
                  className={styles.paginationButton}
                  disabled={page <= 1}
                  onClick={() => handlePageChange(page - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  className={styles.paginationButton}
                  disabled={page >= totalPages}
                  onClick={() => handlePageChange(page + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </nav>
          )}
        </div>

        {movies.length === 0 ? (
          <p className={styles.noMovies}>No films featuring this actor were found.</p>
        ) : (
          <div className={styles.movies}>
            <FilmList films={movies} />
          </div>
        )}
      </div>
    </div>
  );
};