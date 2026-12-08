import type { PersonDetails } from "../types";
import { apiFetch } from "./client";

export const getPersonById = (id: number | string) =>
  apiFetch<PersonDetails>(`/api/people/${id}/`);
