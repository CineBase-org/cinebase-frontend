import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "../../contexts/AuthContext";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginWithCredentials } from "../../api/auth";
import { getCurrentUser } from "../../api/user";
import type { AuthCredentials } from "../../types";

import styles from "./Login.module.scss";

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: string })?.from || "/catalog";

  const loginMutation = useMutation({
    mutationFn: async (credentials: AuthCredentials) => {
      const tokens = await loginWithCredentials(credentials);

      localStorage.setItem("access_token", tokens.access);
      localStorage.setItem("refresh_token", tokens.refresh);

      const userData = await getCurrentUser();
      return { userData, tokens };
    },
    onSuccess: ({ userData, tokens }) => {
      login(userData, tokens);
      navigate(from, { replace: true });
    },
    onError: (err) => {
      console.error(err);
    },
  });

  const isLoading = loginMutation.isPending;
  const error = loginMutation.isError ? "Incorrect email or password" : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <div className={styles.loginContainer}>
      <h1>Welcome to <span className={styles.accentText}>CINEBASE</span></h1>

      <form onSubmit={handleSubmit} className={styles.form}>
        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.inputGroup}>
          <label htmlFor="email">Email</label>
          <input 
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Loading..." : "Log in"}
        </button>

        <div className={styles.footerText}>
          Don't have an account? <Link to="/register" className={styles.link}>Register</Link>
        </div>
      </form>
    </div>
  );
};