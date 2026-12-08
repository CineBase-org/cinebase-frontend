import type {
  CheckoutSessionResponse,
  PortalSessionResponse,
  SubscriptionStatus,
} from "../types";
import { apiFetch } from "./client";

export const createCheckoutSession = () =>
  apiFetch<CheckoutSessionResponse>("/api/payments/checkout/", {
    method: "POST",
  });

export const createBillingPortalSession = () =>
  apiFetch<PortalSessionResponse>("/api/payments/portal/", {
    method: "POST",
  });

export const getSubscriptionStatus = () =>
  apiFetch<SubscriptionStatus>("/api/payment/subscription/");
