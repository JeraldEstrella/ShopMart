import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { queryClient } from '../main';
import { supabase } from '../config/Supabase';
import authService from '../services/AuthService';
import userService from '../services/UserService';

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextProps extends AuthState {
  isDarkmode: boolean;
  setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
  });

  const [isDarkmode, setDarkMode] = useState(false);

  // ✅ sync data-theme whenever isDarkmode changes
  useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      isDarkmode ? 'dark' : 'light'
    );
  }, [isDarkmode]);

  useEffect(() => {
    const handleSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        setAuth({
          isAuthenticated: !!session,
          isLoading: false,
        });

        if (session) {
          // ✅ Updated to use the modern unified query syntax
          await queryClient.query({
            queryKey: ['user', session.user.id],
            queryFn: () => userService.getUser(session.user.id),
            staleTime: 'static',
          });
        }
      } catch (error) {
        console.error(error);

        setAuth({
          isAuthenticated: false,
          isLoading: false,
        });
      }
    };

    handleSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      try {
        if (event === 'SIGNED_IN' && session) {
          setAuth({
            isAuthenticated: true,
            isLoading: false,
          });

          await authService.storeToken(session);

          await queryClient.query({
            queryKey: ['user', session.user.id],
            queryFn: () => userService.getUser(session.user.id),
            staleTime: 'static',
          });
        }

        if (event === 'SIGNED_OUT') {
          setAuth({
            isAuthenticated: false,
            isLoading: false,
          });

          queryClient.removeQueries({
            queryKey: ['user'],
          });
        }
      } catch (error) {
        console.error(error);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...auth,
        isDarkmode,
        setDarkMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }

  return context;
}
