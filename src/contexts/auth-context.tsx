import { createContext, useContext, useState, ReactNode } from "react";

const AUTH_STORAGE_KEY = "dtnk_contestant_auth_v1";

interface AuthState {
  username: string | null;
  role: string | null;
  contestId?: string | null;
  teamColor?: string | null;
}

interface AuthContextType extends AuthState {
  login: (data: AuthState) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

function loadStoredAuth(): AuthState {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.username) {
        return {
          username: parsed.username,
          role: parsed.role || "contestant",
          contestId: parsed.contestId || null,
          teamColor: parsed.teamColor || null,
        };
      }
    }
  } catch {
    // ignore
  }
  return { username: null, role: null, contestId: null, teamColor: null };
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [auth, setAuth] = useState<AuthState>(loadStoredAuth);

  const login = (data: AuthState) => {
    setAuth(data);
    try {
      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  };

  const logout = () => {
    const empty: AuthState = {
      username: null,
      role: null,
      contestId: null,
      teamColor: null,
    };
    setAuth(empty);
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...auth,
        login,
        logout,
        isAuthenticated: !!auth.username,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
};
