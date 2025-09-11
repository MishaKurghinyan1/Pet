"use client";

import React, { createContext, useEffect, useState } from "react";

const parseJwt = (token: string) => {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
};

interface ApiProviderProps {
  children: React.ReactNode;
}

interface ApiContextType {
  apiFetch: (url: string, options?: RequestInit) => Promise<any>;
}

export const ApiContext = createContext<ApiContextType>({
  apiFetch: async () => {},
});

export const ApiProvider: React.FC<ApiProviderProps> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  let refreshTimer: NodeJS.Timeout;

  // Only access localStorage on client
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedToken = localStorage.getItem("token");
      if (storedToken) setToken(storedToken);
    }
  }, []);

  const getToken = () => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem("token") || "";
  };

  const refreshToken = async () => {
    try {
      const res = await fetch("http://localhost:8000/auth/refresh", {
        method: "POST",
        credentials: "include",
      });

      if (!res.ok) {
        if (typeof window !== "undefined") localStorage.removeItem("token");
        if (typeof window !== "undefined") window.location.href = "/login";
        return null;
      }

      const text = await res.text();
      const data = text ? JSON.parse(text) : null;

      if (data?.accessToken) {
        localStorage.setItem("token", data.accessToken);
        setToken(data.accessToken);
        return data.accessToken;
      }

      return null;
    } catch (err) {
      console.error("Failed to refresh token", err);
      return null;
    }
  };

  const scheduleRefresh = (accessToken: string) => {
    const payload = parseJwt(accessToken);
    if (!payload?.exp) return;

    const expiresInMs = payload.exp * 1000 - Date.now() - 30_000;
    if (refreshTimer) clearTimeout(refreshTimer);

    refreshTimer = setTimeout(async () => {
      const newToken = await refreshToken();
      if (newToken) scheduleRefresh(newToken);
    }, expiresInMs);
  };

  useEffect(() => {
    if (token) scheduleRefresh(token);
    return () => refreshTimer && clearTimeout(refreshTimer);
  }, [token]);

  const apiFetch = async (url: string, options: RequestInit = {}) => {
    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${getToken()}`,
    };
    options.credentials = "include";

    let res = await fetch(url, options);

    if (res.status === 401) {
      const newToken = await refreshToken();
      if (!newToken) return null;

      options.headers = {
        ...options.headers,
        Authorization: `Bearer ${newToken}`,
      };
      res = await fetch(url, options);

      if (res.status === 401) {
        if (typeof window !== "undefined") localStorage.removeItem("token");
        if (typeof window !== "undefined") window.location.href = "/login";
        return null;
      }
    }

    // Safely parse JSON only if content exists
    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok) throw data;

    return data;
  };

  return (
    <ApiContext.Provider value={{ apiFetch }}>{children}</ApiContext.Provider>
  );
};
