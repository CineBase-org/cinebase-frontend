import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { loginWithCredentials, registerUser } from '../../api/auth';
import { getCurrentUser } from '../../api/user';
import type { AuthCredentials } from '../../types';

import styles from './Register.module.scss';

export const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const registerMutation = useMutation({
    mutationFn: async (credentials: AuthCredentials) => {
      await registerUser(credentials);
      const tokens = await loginWithCredentials(credentials);

      localStorage.setItem("access_token", tokens.access);
      localStorage.setItem("refresh_token", tokens.refresh);

      const userData = await getCurrentUser();
      return { userData, tokens };
    },
    onSuccess: ({ userData, tokens }) => {
      login(userData, tokens);
      navigate("/user");
    },
    onError: (err) => {
      console.error(err);
    },
  });

  const isLoading = registerMutation.isPending;
  const error = registerMutation.isError
    ? "Registration error. Check the entered data, or this email already exists."
    : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    registerMutation.mutate({ email, password });
  };

  return (
    <div className={styles.registerContainer}>
      <h1 className={styles.title}>Registration with <span className={styles.accentText}>CINEBASE</span></h1>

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
            minLength={6}
          />
        </div>

        <button type="submit" disabled={isLoading}>
          {isLoading ? "Loading..." : "Create an account"}
        </button>

        <div className={styles.footerText}>
          Already have an account? <Link to="/login" className={styles.link}>Log in</Link>
        </div>
      </form>
    </div>
  );
};