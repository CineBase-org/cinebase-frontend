import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getSubscriptionStatus } from "../../api/payments";
import styles from './PaymentSuccess.module.scss';
import { CheckCircle2, Loader2 } from "lucide-react";

export const PaymentSuccess = () => {
  const [hasTimeout, setHasTimeout] = useState(false);
  const navigate = useNavigate();

  const { data } = useQuery({
    queryKey: ["subscriptionStatus"],
    queryFn: getSubscriptionStatus,
    refetchInterval: (query) =>
      query.state.data?.is_active || hasTimeout ? false : 2000,
  });

  const isActive = Boolean(data?.is_active);
  const isLoading = !isActive && !hasTimeout;

  useEffect(() => {
    if (!isActive) return;

    const redirectTimer = window.setTimeout(() => {
      navigate('/movie-picker');
    }, 2500);

    return () => window.clearTimeout(redirectTimer);
  }, [isActive, navigate]);

  useEffect(() => {
    if (isActive) return;

    const timeout = window.setTimeout(() => {
      setHasTimeout(true);
    }, 3000);

    return () => window.clearTimeout(timeout);
  }, [isActive]);


  return (
    <main className={styles.paymentSuccessContainer}>
      <div className={styles.card}>
        {isLoading && !hasTimeout && (
          <>
          <Loader2 className={styles.spinner} size={56} />
          <h1 className={styles.title}>Payment processing...</h1>
          <p className={styles.text}>
            We are contacting Stripe to activate your subscription. This will take just a few seconds.
          </p>
          </>
        )}

        {isActive && (
          <>
          <CheckCircle2 className={styles.successIcon} size={64} />
          <h1 className={styles.title}>Thank you for subscribing!</h1>
          <p className={styles.text}>
            Payment successfully confirmed. We are now redirecting you to MoviePicker...
          </p>
          </>
        )}

        {hasTimeout && !isActive && (
          <>
          <h1 className={styles.title}>Activation delay</h1>
          <p className={styles.text}>
            The payment went through, but the backend is still processing the webhook. You can head over to MoviePicker right now.
          </p>
          <button
            className={styles.button}
            onClick={() => navigate('/moviepicker')}
          >
            Go to MoviePicker
          </button>
          </>
        )}
      </div>
    </main>
  );
};