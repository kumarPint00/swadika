"use client";
import { createContext, useContext, useState, useMemo } from "react";
import { PaletteMode, ThemeProvider, createTheme } from "@mui/material";

const ColorModeContext = createContext({ toggle: () => {} });
export const useColorMode = () => useContext(ColorModeContext);

export function ColorModeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<PaletteMode>(
    (typeof window !== "undefined" && (localStorage.getItem("mode") as PaletteMode)) || "light"
  );
  const value = useMemo(
    () => ({
      toggle: () =>
        setMode((prev) => {
          const next = prev === "light" ? "dark" : "light";
          localStorage.setItem("mode", next);
          return next;
        }),
    }),
    []
  );
  
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: "#B83227",
            light: "#D95A3D",
            dark: "#7F1D18",
            contrastText: "#FFFFFF",
          },
          secondary: {
            main: "#F2A900",
            light: "#FFD166",
            dark: "#B87503",
            contrastText: mode === "dark" ? "#FFFFFF" : "#000000",
          },
          background: {
            default: mode === "dark" ? "#2B1A12" : "#FFF8EC",
            paper: mode === "dark" ? "#24130E" : "#FFFFFF",
          },
          text: {
            primary: mode === "dark" ? "#FFF8EC" : "#2B1A12",
            secondary: mode === "dark" ? "#D9C7B5" : "#6F5A48",
          },
          divider: mode === "dark" ? "rgba(255, 255, 255, 0.12)" : "rgba(111, 90, 72, 0.12)",
          success: {
            main: "#2E7D32",
            light: "#5EA85F",
            dark: "#1B5E20",
          },
          warning: {
            main: "#F2A900",
            light: "#FFD166",
            dark: "#B87503",
          },
          error: {
            main: "#EF4444",
            light: "#F87171",
            dark: "#DC2626",
          },
          info: {
            main: "#2A6F97",
            light: "#5FA8D3",
            dark: "#184E77",
          },
        },
        typography: {
          fontFamily: `"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
          h1: {
            fontFamily: `"Plus Jakarta Sans", sans-serif`,
            fontSize: "4rem",
            fontWeight: 800,
            letterSpacing: "0",
            lineHeight: 1.1,
          },
          h2: {
            fontFamily: `"Plus Jakarta Sans", sans-serif`,
            fontSize: "3rem",
            fontWeight: 700,
            letterSpacing: "0",
            lineHeight: 1.2,
          },
          h3: {
            fontFamily: `"Plus Jakarta Sans", sans-serif`,
            fontSize: "2.25rem",
            fontWeight: 700,
            letterSpacing: "0",
            lineHeight: 1.3,
          },
          h4: {
            fontFamily: `"Plus Jakarta Sans", sans-serif`,
            fontSize: "1.75rem",
            fontWeight: 600,
            letterSpacing: "0",
          },
          h5: {
            fontFamily: `"Plus Jakarta Sans", sans-serif`,
            fontSize: "1.5rem",
            fontWeight: 600,
          },
          h6: {
            fontFamily: `"Plus Jakarta Sans", sans-serif`,
            fontSize: "1.25rem",
            fontWeight: 600,
          },
          subtitle1: {
            fontSize: "1.125rem",
            fontWeight: 500,
            letterSpacing: "0.01em",
            lineHeight: 1.7,
          },
          subtitle2: {
            fontSize: "1rem",
            fontWeight: 500,
            letterSpacing: "0.01em",
            lineHeight: 1.6,
          },
          body1: {
            fontSize: "1rem",
            fontWeight: 400,
            lineHeight: 1.7,
            letterSpacing: "0.01em",
          },
          body2: {
            fontSize: "0.875rem",
            fontWeight: 400,
            lineHeight: 1.6,
          },
          button: {
            fontWeight: 600,
            textTransform: "none",
            letterSpacing: "0.03em",
          },
          caption: {
            fontSize: "0.75rem",
            fontWeight: 400,
            letterSpacing: "0.03em",
          },
          overline: {
            fontSize: "0.75rem",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          },
        },
        shape: {
          borderRadius: 8,
        },
        components: {
          MuiCard: {
            styleOverrides: {
              root: {
                borderRadius: 8,
                transition: "all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
                border: mode === "dark" 
                  ? "1px solid rgba(255, 255, 255, 0.1)"
                  : "1px solid rgba(111, 90, 72, 0.08)",
                background: mode === "dark"
                  ? "linear-gradient(135deg, rgba(26, 31, 58, 0.9) 0%, rgba(26, 31, 58, 0.7) 100%)"
                  : "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)",
                backdropFilter: "blur(20px)",
                boxShadow: mode === "dark"
                  ? "0 8px 32px rgba(0, 0, 0, 0.4)"
                  : "0 8px 32px rgba(0, 0, 0, 0.06)",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: mode === "dark"
                    ? "0 24px 48px rgba(184, 50, 39, 0.3), 0 0 0 1px rgba(184, 50, 39, 0.2)"
                    : "0 24px 48px rgba(184, 50, 39, 0.2), 0 0 0 1px rgba(184, 50, 39, 0.1)",
                  border: mode === "dark"
                    ? "1px solid rgba(184, 50, 39, 0.3)"
                    : "1px solid rgba(184, 50, 39, 0.2)",
                },
              },
            },
          },
          MuiButton: {
            styleOverrides: {
              root: {
                borderRadius: 8,
                padding: "14px 32px",
                fontSize: "1rem",
                fontWeight: 600,
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                textTransform: "none",
              },
              contained: {
                background: "linear-gradient(135deg, #B83227 0%, #D95A3D 100%)",
                boxShadow: mode === "dark"
                  ? "0 8px 24px rgba(184, 50, 39, 0.4), 0 0 0 1px rgba(184, 50, 39, 0.15) inset"
                  : "0 8px 24px rgba(184, 50, 39, 0.3), 0 0 0 1px rgba(184, 50, 39, 0.1) inset",
                "&:hover": {
                  background: "linear-gradient(135deg, #7F1D18 0%, #B83227 100%)",
                  boxShadow: mode === "dark"
                    ? "0 12px 32px rgba(184, 50, 39, 0.5), 0 0 0 1px rgba(184, 50, 39, 0.25) inset"
                    : "0 12px 32px rgba(184, 50, 39, 0.4), 0 0 0 1px rgba(184, 50, 39, 0.2) inset",
                  transform: "translateY(-2px)",
                },
                "&:active": {
                  transform: "translateY(-1px) scale(0.98)",
                },
              },
              outlined: {
                borderWidth: 2,
                borderColor: "rgba(184, 50, 39, 0.5)",
                color: "#B83227",
                "&:hover": {
                  borderWidth: 2,
                  borderColor: "#B83227",
                  background: mode === "dark"
                    ? "rgba(184, 50, 39, 0.15)"
                    : "rgba(184, 50, 39, 0.05)",
                  transform: "translateY(-2px)",
                },
              },
            },
          },
          MuiTextField: {
            styleOverrides: {
              root: {
                "& .MuiOutlinedInput-root": {
                  borderRadius: 8,
                  background: mode === "dark"
                    ? "rgba(255, 255, 255, 0.05)"
                    : "rgba(255, 255, 255, 0.8)",
                  backdropFilter: "blur(10px)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    background: mode === "dark"
                      ? "rgba(255, 255, 255, 0.08)"
                      : "rgba(255, 255, 255, 0.95)",
                  },
                  "&.Mui-focused": {
                    background: mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "#FFFFFF",
                    boxShadow: "0 0 0 4px rgba(184, 50, 39, 0.1)",
                  },
                },
              },
            },
          },
          MuiChip: {
            styleOverrides: {
              root: {
                borderRadius: 12,
                fontWeight: 600,
                padding: "8px 4px",
                backdropFilter: "blur(10px)",
              },
              filled: {
                background: mode === "dark"
                  ? "linear-gradient(135deg, rgba(184, 50, 39, 0.25) 0%, rgba(242, 169, 0, 0.25) 100%)"
                  : "linear-gradient(135deg, rgba(184, 50, 39, 0.15) 0%, rgba(242, 169, 0, 0.15) 100%)",
                border: mode === "dark"
                  ? "1px solid rgba(184, 50, 39, 0.3)"
                  : "1px solid rgba(184, 50, 39, 0.2)",
              },
            },
          },
          MuiAppBar: {
            styleOverrides: {
              root: {
                background: mode === "dark"
                  ? "rgba(26, 31, 58, 0.8)"
                  : "rgba(255, 255, 255, 0.7)",
                backdropFilter: "blur(20px) saturate(180%)",
                boxShadow: mode === "dark"
                  ? "0 1px 0 0 rgba(255, 255, 255, 0.1)"
                  : "0 1px 0 0 rgba(0, 0, 0, 0.05)",
              },
            },
          },
        },
      }),
    [mode]
  );
  
  return (
    <ColorModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ColorModeContext.Provider>
  );
}
