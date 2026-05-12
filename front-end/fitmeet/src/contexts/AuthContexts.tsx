import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import api from "../api/axios";
import { User } from "../types";

interface AuthContextData {
  user: User | null;
  token: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  updateUser: (data: Partial<User>) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem("@fitmeet:token");
    const storedUser = localStorage.getItem("@fitmeet:user");
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  async function signIn(email: string, password: string) {
    const { data } = await api.post("/auth/sign-in", { email, password });
    setToken(data.token);
    setUser(data);
    localStorage.setItem("@fitmeet:token", data.token);
    localStorage.setItem("@fitmeet:user", JSON.stringify(data));
  }

  function signOut() {
    setToken(null);
    setUser(null);
    localStorage.removeItem("@fitmeet:token");
    localStorage.removeItem("@fitmeet:user");
  }

  function updateUser(data: Partial<User>) {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...data };
      localStorage.setItem("@fitmeet:user", JSON.stringify(updated));
      return updated;
    });
  }

  return (
    <AuthContext.Provider
      value={{ user, token, signIn, signOut, updateUser, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}