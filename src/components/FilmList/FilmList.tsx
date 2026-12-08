import type { MovieListItem } from '../../types';
import { FilmCard } from '../FilmCard';
import styles from './FilmList.module.scss';

type Props = {
  films: MovieListItem[];
};

export const FilmList = ({ films }: Props) => {
  return (
    <div className={styles.films}>
      {films.map(film => (
        <FilmCard key={film.id} film={film} />
      ))}
    </div>
  );
};