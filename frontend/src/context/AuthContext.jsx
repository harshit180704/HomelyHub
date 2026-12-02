
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { authAPI } from "../api/services";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem("homelyhub_token");
    localStorage.removeItem("homelyhub_user");
    setUser(null);
  };

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("homelyhub_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await authAPI.me();
        setUser(data.user);
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();

    window.addEventListener(
      "homelyhub:unauthorized",
      logout
    );

    return () => {
      window.removeEventListener(
        "homelyhub:unauthorized",
        logout
      );
    };
  }, []);

  const saveSession = (data) => {
    localStorage.setItem("homelyhub_token", data.token);

    localStorage.setItem(
      "homelyhub_user",
      JSON.stringify(data.user)
    );

    setUser(data.user);
    return data.user;
  };

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    return saveSession(data);
  };

  const register = async (details) => {
    const { data } = await authAPI.register(details);
    return saveSession(data);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(user),
        isHost: user?.role === "host"
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
