import { createContext, useContext, useEffect, useState } from "react";
import { client } from "../lib/api/client";
import { refreshClient } from "../lib/api/refreshClient";
import { tokenStore } from "./tokenStore";

type User = {
  _id: string;
  name: string;
  email: string;
  // add other fields as needed
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        // Attempt to refresh token using HttpOnly cookie
        const { data: refreshData } = await refreshClient.post("/auth/refresh");
        tokenStore.set(refreshData.data.accessToken);

        // Fetch user profile with new token
        const { data: userData } = await client.get("/users/me");
        if (mounted) {
          setUser(userData.data);
        }
      } catch (error) {
        // Normal if user is not logged in or session expired
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    bootstrap();

    return () => {
      mounted = false;
    };
  }, []);

  const logout = async () => {
    try {
      await client.post("/auth/logout");
    } catch (err) {
      console.error("Logout error", err);
    } finally {
      tokenStore.clear();
      setUser(null);
      window.location.href = "/login";
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
