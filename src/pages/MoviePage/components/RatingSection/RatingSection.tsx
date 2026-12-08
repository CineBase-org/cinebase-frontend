import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import clsx from "clsx";

import { StarRating } from "../../../../components/StarRating";
import { useUserRating } from "../../hooks/useUserRating";

import styles from "./RatingSection.module.scss";
import { useAuth } from "../../../../contexts/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";
import { rateMovie } from "../../../../api/movies";
import { analytics } from "../../../../services/analytics";

const LABELS = ["Terrible", "Poor", "Okay", "Good", "Great"] as const;

interface Props {
  movieId: number;
  averageRating: number;
  ratingsCount: number;
  className?: string;
}

const formatScore = (value: number) => String(Number(value.toFixed(1)));

export const RatingSection = ({
  movieId,
  averageRating,
  ratingsCount,
  className,
}: Props) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const { rating: userRating, setRating } = useUserRating(movieId);
  const [hovered, setHovered] = useState<number | null>(null);

  const [initialRating, setInitialRating] = useState<number | null | undefined>(undefined);
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!hasInitialized.current && userRating !== undefined) {
      hasInitialized.current = true;
      setInitialRating(userRating);
    }
  }, [userRating]);

  let count = ratingsCount;
  let average = averageRating;

  if (initialRating !== null && initialRating !== undefined) {
    if (userRating !== initialRating) {
      count = ratingsCount;
      const totalSum = averageRating * ratingsCount - initialRating + (userRating ?? 0);
      average = ratingsCount > 0 ? totalSum / ratingsCount : (userRating ?? averageRating);
    }
  } else {
    if (userRating !== null && userRating !== undefined) {
      count = ratingsCount + 1;
      const totalSum = averageRating * ratingsCount + userRating;
      average = totalSum / count;
    }
  }

  const feedbackValue = hovered ?? userRating;

  const ratingMutation = useMutation({
    mutationFn: (newRating: number) => rateMovie(movieId, newRating),
    onMutate: (newRating) => {
      const previousRating = userRating;
      setRating(newRating);
      return { previousRating };
    },
    onSuccess: (_data, newRating) => {
      analytics.track('movie_rate', {
        movie_id: movieId,
        properties: { score: newRating }
      });
    },
    onError: (error, _newRating, context) => {
      console.error("Failed to send rating to backend:", error);
      setRating(context?.previousRating ?? 0);
    },
  });

  const handleRatingChange = (newRating: number) => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    ratingMutation.mutate(newRating);
  };

  return (
      <section
          className={clsx(styles.box, className)}
          aria-label="Ratings"
      >
          <h2 className={styles.label}>Average Rating</h2>
          <div className={styles.row}>
              <StarRating
                  value={average}
                  size={26}
              />
              <span className={styles.score}>
                  {count > 0 ? formatScore(average) : "–"} / 5
              </span>
          </div>

          <h2 className={styles.label}>Rate This Movie</h2>
          <StarRating
              value={userRating ?? 0}
              size={26}
              onChange={handleRatingChange}
              onHover={setHovered}
          />

          <p
              className={styles.feedback}
              aria-live="polite"
          >
              {feedbackValue !== null && feedbackValue > 0
                ? LABELS[Math.ceil(feedbackValue) - 1]
                : ""}
              {hovered === null && userRating !== null && (
                  <span className={styles.thanks}> · Thanks for rating!</span>
              )}
          </p>
      </section>
  );
};