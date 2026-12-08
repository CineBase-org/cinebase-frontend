export interface User {
  first_name: string;
  last_name: string;
  bio: string;
  location: string;
  birth_date: string;
  avatar: string | null;
  author_avatar?: string | null;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}
