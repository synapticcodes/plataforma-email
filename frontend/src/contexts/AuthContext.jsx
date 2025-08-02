import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../config/supabase';
import { toast } from 'react-toastify';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    // Verificar sessão existente
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await auth.getSession();
        
        if (error) {
          console.error('Erro ao verificar sessão:', error);
        } else {
          setSession(session);
          setUser(session?.user ?? null);
        }
      } catch (error) {
        console.error('Erro inesperado ao verificar sessão:', error);
      } finally {
        setLoading(false);
      }
    };

    checkSession();

    // Listener para mudanças de autenticação
    const { data: { subscription } } = auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        // Tratar diferentes eventos
        switch (event) {
          case 'SIGNED_IN':
            toast.success('Login realizado com sucesso!');
            break;
          case 'SIGNED_OUT':
            toast.info('Logout realizado com sucesso!');
            break;
          case 'TOKEN_REFRESHED':
            console.log('Token refreshed');
            break;
          case 'PASSWORD_RECOVERY':
            toast.info('Email de recuperação enviado!');
            break;
        }
      }
    );

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => {
    try {
      setLoading(true);
      const result = await auth.signIn(email, password);
      return result;
    } catch (error) {
      console.error('Erro no signIn:', error);
      return { data: null, error };
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      setLoading(true);
      const result = await auth.signOut();
      return result;
    } catch (error) {
      console.error('Erro no signOut:', error);
      return { error };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email) => {
    try {
      const result = await auth.resetPassword(email);
      return result;
    } catch (error) {
      console.error('Erro no resetPassword:', error);
      return { data: null, error };
    }
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signOut,
    resetPassword,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;