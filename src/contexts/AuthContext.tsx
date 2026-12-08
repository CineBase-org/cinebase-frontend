import { createContext, useContext, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser } from "../api/user";
import type { AuthTokens, User } from "../types";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (userData: User, tokens: AuthTokens) => void;
  logout: () => void;
  updateUser: (userData: User) => void;
}

const AUTH_USER_QUERY_KEY = ["auth", "me"] as const;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({children}: {children: ReactNode}) => {
  const [hasToken, setHasToken] = useState(() =>
    Boolean(localStorage.getItem("access_token")),
  );
  const queryClient = useQueryClient();

  const { data: user = null, isLoading } = useQuery({
    queryKey: AUTH_USER_QUERY_KEY,
    queryFn: getCurrentUser,
    enabled: hasToken,
    retry: false,
  });

  const updateUser = (userData: User) => {
    queryClient.setQueryData(AUTH_USER_QUERY_KEY, userData);
  };

  const login = (userData: User, tokens: AuthTokens) => {
    localStorage.setItem("access_token", tokens.access);
    localStorage.setItem("refresh_token", tokens.refresh);
    queryClient.setQueryData(AUTH_USER_QUERY_KEY, userData);
    setHasToken(true);
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setHasToken(false);
    queryClient.removeQueries({ queryKey: AUTH_USER_QUERY_KEY });
    queryClient.removeQueries({ queryKey: ["watchlist"] });
  };

  if (isLoading) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, updateUser}}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};