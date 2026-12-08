import { useMutation } from '@tanstack/react-query';
import { createBillingPortalSession } from '../../../../api/payments';
import { CreditCard, ExternalLink, Loader2 } from 'lucide-react';
import styles from './UserSubscriptionSection.module.scss';


export const UserSubscriptionSection = () => {
  const portalMutation = useMutation({
    mutationFn: createBillingPortalSession,
    onSuccess: (response) => {
      if (response.url) {
        window.location.href = response.url;
      }
    },
    onError: (error) => {
      console.error("Failed to open billing portal:", error);
    },
  });

  const isLoading = portalMutation.isPending;

  return (
    <div className={styles.subscriptionCard}>
      <div className={styles.subscriptionHeader}>
        <CreditCard className={styles.subscriptionIcon} size={24} />
        <h3 className={styles.subscriptionTitle}>Subscription Management</h3>
      </div>
      <p className={styles.subscriptionText}>
        Manage your payment method, view your transaction history, or cancel your subscription via the secure Stripe portal.
      </p>
      <button
        onClick={() => portalMutation.mutate()}
        disabled={isLoading}
        className={styles.portalButton}
      >
        {isLoading ? (
          <>
            <Loader2 className={styles.spinner} size={18} />
            Opening the portal...
          </>
        ) : (
          <>
            Manage subscription
            <ExternalLink size={16} />
          </>
        )}
      </button>
    </div>
  );
};