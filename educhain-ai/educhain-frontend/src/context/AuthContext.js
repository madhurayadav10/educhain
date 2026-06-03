import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);
export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("educhain_user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem("educhain_user");
        localStorage.removeItem("educhain_token");
      }
    }
  }, []);

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem("educhain_user", JSON.stringify(userData));
    if (userData.token) {
      localStorage.setItem("educhain_token", userData.token);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("educhain_user");
    localStorage.removeItem("educhain_token");
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated, API_URL }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

