import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

const ThemeContext = createContext(undefined);

/** Accepts stale localStorage ("Light"/"Dark") and normalizes. */
export function normalizeTheme(raw) {
  if (raw == null || raw === "") return "light";
  const t = String(raw).trim().toLowerCase();
  return t === "dark" ? "dark" : "light";
}

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() =>
    normalizeTheme(
      typeof localStorage !== "undefined"
        ? localStorage.getItem("theme")
        : "light"
    )
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const setTheme = useCallback((value) => {
    setThemeState(normalizeTheme(value));
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      isDark: theme === "dark",
    }),
    [theme, setTheme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (ctx === undefined) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
};
