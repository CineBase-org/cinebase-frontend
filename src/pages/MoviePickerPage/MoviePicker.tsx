import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';

import styles from './MovierPicker.module.scss';
import { Brain, Coffee, Film, Heart, Smile, Zap } from 'lucide-react';
import { GenreStep } from './components/GenreStep';
import { MoodStep, type Moodoption } from './components/MoodStep';
import { YearStep } from './components/YearStep';
import { RatingStep } from './components/RatingStep';
import { SurpriseCard } from './components/SurpriseCard';
import { ApiError } from '../../api/client';
import { getGenres, pickRandomMovie } from '../../api/movies';
import { createCheckoutSession } from '../../api/payments';
import type { RandomMoviePickerParams } from '../../types';
import { PreferencesSummary } from './components/PreferencesSummary';
import { analytics } from '../../services/analytics';
import { MoviePickerPaywall } from './components/MoviePickerPaywal';

const DEFAULT_YEARS: [number, number] = [2010, 2026];

const GENRES = [
  'All', 'Action', 'Sci-Fi', 'Adventure', 'Drama', 
  'Comedy', 'Thriller', 'Mystery', 'Animation', 'Fantasy', 
  'Horror', 'Crime', 'Romance', 'Documentary', 'War', 'Western', 'History'
];

const normalizeGenreName = (name: string): string => {
  if (name === 'Science Fiction') return 'Sci-Fi';
  return name;
};

const MOODS: Moodoption[] = [
  { id: 'mind-bending', label: 'Mind-bending', icon: Brain },
  { id: 'feel-good', label: 'Feel-good', icon: Smile },
  { id: 'intense', label: 'Intense', icon: Zap },
  { id: 'emotional', label: 'Emotional', icon: Heart },
  { id: 'relaxing', label: 'Relaxing', icon: Coffee },
];

const MOOD_MAP: Record<string, string[]> = {
  'mind-bending': ['Sci-Fi', 'Mystery', 'Thriller'],
  'feel-good': ['Comedy', 'Romance', 'Animation'],
  'intense': ['Action', 'Thriller', 'Crime', 'War'],
  'emotional': ['Drama', 'Romance', 'History'],
  'relaxing': ['Comedy', 'Fantasy', 'Animation', 'Documentary'],
};

export const MoviePicker = () => {
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [yearRange, setYearRange] = useState<[number, number]>(DEFAULT_YEARS);
  const [minRating, setMinRating] = useState<number>(0);
  const [isSubscriptionRequired, setIsSubscriptionRequired] = useState(false);

  const { data: genreNameToId = {}, isLoading: isGenresLoading } = useQuery({
    queryKey: ['genres'],
    queryFn: async () => {
      const list = await getGenres();
      const map: Record<string, number> = {};

      for (const item of list) {
        map[normalizeGenreName(item.name)] = item.id;
        map[item.name] = item.id;
      }

      return map;
    },
    staleTime: Infinity,
  });

  const checkoutMutation = useMutation({
    mutationFn: createCheckoutSession,
    onSuccess: (response) => {
      if (response.url) {
        window.location.href = response.url;
      }
    },
    onError: (error) => {
      console.error('Failed to start checkout:', error);
    },
  });

  const pickMovieMutation = useMutation({
    mutationFn: pickRandomMovie,
    onSuccess: () => {
      setIsSubscriptionRequired(false);
    },
    onError: (err: unknown) => {
      console.error('Error fetching random movie:', err);

      if (err instanceof ApiError && err.status === 401) {
        window.location.href = '/login';
      } else if (err instanceof ApiError && err.status === 403 && err.code === 'subscription_required') {
        setIsSubscriptionRequired(true);
      }
    },
  });

  const pickedMovie = pickMovieMutation.isError ? null : (pickMovieMutation.data ?? null);
  const isLoading = pickMovieMutation.isPending;
  const isError =
    pickMovieMutation.isError && !isSubscriptionRequired
      ? 'No movies found matching your criteria. Try expanding your filters.'
      : null;

  const handleCheckout = () => {
    checkoutMutation.mutate();
  };

  const moodBaseGenres = selectedMood ? (MOOD_MAP[selectedMood] || []) : [];

  const calculatedGenres = selectedGenres.length > 0
    ? (selectedMood 
        ? selectedGenres.filter((g) => moodBaseGenres.includes(g))
        : selectedGenres)
    : moodBaseGenres;

  const effectiveGenres = (selectedGenres.length > 0 && calculatedGenres.length === 0)
    ? selectedGenres
    : calculatedGenres;

  const toggleGenre = (genre: string) => {
    if (genre === 'All') {
      setSelectedGenres([]);
      return;
    }

    setSelectedGenres((prev) => 
      prev.includes(genre)
        ? prev.filter((g) => g !== genre)
        : [...prev, genre]
    );
  };

  const handleMoodSelect = (moodId: string) => {
    setSelectedMood((prev) => (prev === moodId ? '' : moodId));
  };

  const handleRatingSelect = (rating: number) => {
    setMinRating((prev) => (prev === rating ? 0 : rating));
  };

  const handleReset = () => {
    analytics.track('filter_reset');

    setSelectedGenres([]);
    setSelectedMood('');
    setYearRange(DEFAULT_YEARS);
    setMinRating(0);
    setIsSubscriptionRequired(false);
    pickMovieMutation.reset();
  };

  const fetchRandomMovie = (isSurprise = false) => {
    if (isSurprise) {
      analytics.track('surprise_me_click');
    } else {
      analytics.track('filter_apply', {
        properties: {
          genres: effectiveGenres,
          mood: selectedMood || null,
          min_rating: minRating || null,
          year_from: yearRange[0],
          year_to: yearRange[1]
        }
      });
    }

    const pickerParams: RandomMoviePickerParams = {};

    if (isSurprise !== true) {
      if (effectiveGenres.length > 0) {
        const genreIds = effectiveGenres
          .map((g) => genreNameToId[g])
          .filter((id): id is number => typeof id === 'number');

        if (genreIds.length > 0) {
          pickerParams.genres = genreIds;

          if (selectedGenres.length === 0 && selectedMood) {
            pickerParams.genreMatch = 'any';
          }
        }
      }
      if (minRating > 0) {
        pickerParams.minRating = minRating;
      }
      pickerParams.yearFrom = yearRange[0];
      pickerParams.yearTo = yearRange[1];
    }

    pickMovieMutation.mutate(pickerParams);
  };

  if (isSubscriptionRequired) {
    return <MoviePickerPaywall onCheckout={handleCheckout} />;
  }

  return (
    <section className={styles.moviePickerContainer}>
      <div className={styles.pageHeader}>
        <div className={styles.badge}>
          <Film size={16} />
          MOVIE PICKER
        </div>
        <h1 className={styles.title}>
          Find your next favorite <span>movie</span>
        </h1>
        <p className={styles.headerDescription}>
          Tell us what you're in the mood for, and we'll find the perfect movie for you.
        </p>
      </div>

      <div className={styles.grid}>
        <div className={styles.filtersColumn}>
          <div className={styles.filtersCard}>
            <GenreStep 
              genres={GENRES} 
              selectedGenres={selectedGenres} 
              onToggleGenre={toggleGenre}
              hasActiveMood={Boolean(selectedMood)}
            />
            <MoodStep 
              moods={MOODS} 
              selectedMood={selectedMood} 
              onSelectMood={handleMoodSelect}
            />

            <div className={styles.rowGrid}>
              <YearStep 
                yearRange={yearRange}
                onChange={setYearRange}
                minYear={1970}
                maxYear={2026}
              />
              <RatingStep 
                minRating={minRating} 
                onSelectRating={handleRatingSelect}
              />
            </div>
          </div>

          <SurpriseCard
            isLoading={isLoading || isGenresLoading}
            onSurprise={() => fetchRandomMovie(true)}
          />
        </div>
        <PreferencesSummary 
          effectiveGenres={effectiveGenres}
          selectedMood={selectedMood}
          moods={MOODS}
          yearRange={yearRange}
          minRating={minRating}
          pickedMovie={pickedMovie}
          isLoading={isLoading || isGenresLoading}
          isError={isError}
          onReset={handleReset}
          onFindMovies={() => fetchRandomMovie(false)}
        />
      </div>
    </section>
  );
};