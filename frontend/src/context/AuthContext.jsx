
import { useEffect, useState } from "react";
import { AuthContext } from "./authStore";
import { authAPI } from "../api/services";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(
    () => Boolean(localStorage.getItem("homelyhub_token"))
  );

  const logout = () => {
    localStorage.removeItem("homelyhub_token");
    localStorage.removeItem("homelyhub_user");
    setUser(null);
  };

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const token = localStorage.getItem("homelyhub_token");

      if (!token) return;

      try {
        const { data } = await authAPI.me();

        if (
          active &&
          localStorage.getItem("homelyhub_token") === token
        ) {
          setUser(data.user);
        }
      } catch {
        if (
          active &&
          localStorage.getItem("homelyhub_token") === token
        ) {
          logout();
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();

    window.addEventListener(
      "homelyhub:unauthorized",
      logout
    );

    return () => {
      active = false;

      window.removeEventListener(
        "homelyhub:unauthorized",
        logout
      );
    };
  }, []);

  const saveSession = data => {
    localStorage.setItem("homelyhub_token", data.token);

    localStorage.setItem(
      "homelyhub_user",
      JSON.stringify(data.user)
    );

    setUser(data.user);
    return data.user;
  };

  const login = async credentials => {
    const { data } = await authAPI.login(credentials);
    return saveSession(data);
  };

  const register = async details => {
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
