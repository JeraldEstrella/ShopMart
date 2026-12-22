import { supabase } from '../config/Supabase';
import type { User, Session } from '@supabase/supabase-js';

export interface AuthResponse {
  user: User | null;
  session: Session | null;
}

export type AuthProvider = 'google' | 'facebook';

export interface AuthCredentials {
  email: string;
  password: string;
}

class AuthService {
  async storeToken(session: Session) {
    console.log('🔥 storeToken function started');

    const response = await fetch('http://localhost:8080/api/auth/store-token', {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        refreshToken: session.refresh_token,
      }),
    });

    console.log('🔥 fetch completed');
    console.log('Status:', response.status);

    const data = await response.json();

    console.log('Backend response:', data);

    return data;
  }

  async signInWithEmail({ email, password }: AuthCredentials) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    return data;
  }

  async signUpWithEmail({ email, password }: AuthCredentials) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;

    return data;
  }

  async signInWithProvider(provider: AuthProvider) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
    });

    if (error) throw error;

    return data;
  }
}

export default new AuthService();
