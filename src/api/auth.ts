import type { AuthCredentials, AuthTokens } from "../types";
import { apiFetch } from "./client";

export const loginWithCredentials = (credentials: AuthCredentials) =>
  apiFetch<AuthTokens>("/api/user/token/", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const registerUser = (credentials: AuthCredentials) =>
  apiFetch<void>("/api/user/register/", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
