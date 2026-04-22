import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { API } from "~/api";
import { JWT_STORAGE_KEY, ROLE_STORAGE_KEY, USER_STORAGE_KEY } from "~/config";

import type { User } from "~/types/models/backendUser";
import type { Role } from "~/types/role.type";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  role: Role | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const AUTH_CHANGE_EVENT = "sautidesk:auth-change";

function emitAuthChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

function readString(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Cache parsed JSON values per-key so that `useSyncExternalStore` gets a
 * stable reference as long as the underlying localStorage string is unchanged.
 * Returning a fresh `JSON.parse(...)` object on every call would cause React
 * to treat every render as a new snapshot and loop infinitely.
 */
const jsonCache = new Map<string, { raw: string | null; value: unknown }>();

function readJson<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return null;
  }

  const cached = jsonCache.get(key);
  if (cached && cached.raw === raw) {
    return cached.value as T | null;
  }

  let value: T | null = null;
  if (raw) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = null;
    }
  }
  jsonCache.set(key, { raw, value });
  return value;
}

function writeJson(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed to persist ${key}:`, err);
  }
}

function writeString(key: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch (err) {
    console.error(`Failed to persist ${key}:`, err);
  }
}

function clearStorage() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(JWT_STORAGE_KEY);
  window.localStorage.removeItem(USER_STORAGE_KEY);
  window.localStorage.removeItem(ROLE_STORAGE_KEY);
  jsonCache.delete(USER_STORAGE_KEY);
  jsonCache.delete(ROLE_STORAGE_KEY);
}

const getServerToken = () => null;
const getServerUser = () => null;
const getServerRole = () => null;

const getToken = () => readString(JWT_STORAGE_KEY);
const getUser = () => readJson<User>(USER_STORAGE_KEY);
const getRole = () => readJson<Role>(ROLE_STORAGE_KEY);

export function AuthProvider({ children }: { children: ReactNode }) {
  const token = useSyncExternalStore(subscribe, getToken, getServerToken);
  const user = useSyncExternalStore(subscribe, getUser, getServerUser);
  const role = useSyncExternalStore(subscribe, getRole, getServerRole);
  const [isLoading, setIsLoading] = useState(false);
  /** Set after a successful in-app login so we do not call `/users/me` again in the same step. */
  const skipNextUserRefetch = useRef(false);

  useEffect(() => {
    if (!token) return;
    if (skipNextUserRefetch.current) {
      skipNextUserRefetch.current = false;
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const fullUser = await API.authService.getCurrentUser();
        if (cancelled) return;
        writeJson(USER_STORAGE_KEY, fullUser);
        const resolvedRole = fullUser.role ?? null;
        if (resolvedRole) {
          writeJson(ROLE_STORAGE_KEY, resolvedRole);
        } else {
          window.localStorage.removeItem(ROLE_STORAGE_KEY);
        }
        emitAuthChange();
      } catch (err) {
        if (cancelled) return;
        console.error("Session refresh failed:", err);
        clearStorage();
        emitAuthChange();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { jwt, user: basicUser } = await API.authService.login(
        email,
        password,
      );
      skipNextUserRefetch.current = true;

      writeString(JWT_STORAGE_KEY, jwt);

      let fullUser: User = basicUser;
      try {
        fullUser = await API.authService.getCurrentUser();
      } catch (err) {
        console.error("Failed to fetch populated user after login:", err);
      }

      writeJson(USER_STORAGE_KEY, fullUser);

      const resolvedRole = fullUser.role ?? null;
      if (resolvedRole) {
        writeJson(ROLE_STORAGE_KEY, resolvedRole);
      } else if (typeof window !== "undefined") {
        window.localStorage.removeItem(ROLE_STORAGE_KEY);
      }

      emitAuthChange();
    } catch (err) {
      clearStorage();
      emitAuthChange();
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearStorage();
    emitAuthChange();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      role,
      isAuthenticated: Boolean(token),
      isLoading,
      login,
      logout,
    }),
    [user, token, role, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
