import { createContext, useContext, useEffect, useState } from 'react';

// --- Temporary mock types until MERN backend replaces authentication ---
type User = {
  id: string;
  email?: string;
  full_name?: string;
} | null;

type Session = null;

// --- Supabase Removed: Temporary Mock (Option B) ---
const supabase = {
  auth: {
    // Mock auth listener
    onAuthStateChange: (callback: any) => {
      const session = null; // no real session
      callback("SIGNED_OUT", session);
      return { subscription: { unsubscribe: () => {} } };
    },

    // Mock getSession
    getSession: async () => ({
      data: { session: null },
    }),

    // Mock sign-in
    signInWithPassword: async ({ email, password }: any) => {
      return { 
        error: null,
        data: { 
          user: { 
            id: "mock-user-id",
            email,
            full_name: "Mock User",
          },
        },
      };
    },

    // Mock sign-up
    signUp: async () => {
      return { error: null };
    },

    // Mock sign-out
    signOut: async () => ({ error: null }),
  },
};

interface AuthContextType {
  user: User;
  session: Session;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName: string, enrollmentId?: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User>(null);
  const [session, setSession] = useState<Session>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock auth state listener
    const { subscription } = supabase.auth.onAuthStateChange(
      (_event: string, session: Session) => {
        setSession(session);
        setUser(session ? { id: "mock-user-id" } : null);
        setLoading(false);
      }
    );

    // Mock initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session ? { id: "mock-user-id" } : null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (_email: string, _password: string, token?: string) => {
  if (!token) return { error: "No token received" };

  // Save token
  localStorage.setItem("token", token);

  // Decode JWT to get REAL user + role
  const payload = JSON.parse(atob(token.split(".")[1]));

  setUser({
    id: payload.id,
    email: payload.email,
    full_name: payload.role, // optional
  });

  return { error: null };
};


  const signUp = async (email: string, password: string, fullName: string, enrollmentId?: string) => {
    // Supabase removed — mock signup success
    return { error: null };
  };

  const signOut = async () => {
    // Supabase removed — mock logout
    setUser(null);
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
