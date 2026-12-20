// src/mui/theme.ts
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#24483A",        // Swadika tomato red - warm, appetizing, rooted
      light: "#3D6E56",
      dark: "#16372A",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#BA6935",        // Turmeric gold - festive and food-first
      light: "#F0BA86",
      dark: "#8B4326",
      contrastText: "#192923",
    },
    background: {
      default: "#F7F3E8",     // Warm plate backdrop
      paper: "#FFFFFF",
    },
    text: {
      primary: "#192923",     // Deep masala charcoal
      secondary: "#4F5C53",
    },
    divider: "rgba(111, 90, 72, 0.16)",
    success: {
      main: "#2E7D32",        // Coriander green
      light: "#5EA85F",
      dark: "#1B5E20",
    },
    warning: {
      main: "#BA6935",
      light: "#F0BA86",
      dark: "#8B4326",
    },
    error: {
      main: "#EF4444",        // Red - bold, clear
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
      background: "linear-gradient(135deg, #24483A 0%, #BA6935 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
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
    borderRadius: 16,
  },
  shadows: [
    "none",
    "0px 2px 8px rgba(36, 72, 58, 0.08)",
    "0px 4px 12px rgba(36, 72, 58, 0.12)",
    "0px 8px 24px rgba(36, 72, 58, 0.16)",
    "0px 12px 32px rgba(36, 72, 58, 0.2)",
    "0px 16px 40px rgba(36, 72, 58, 0.24)",
    "0px 20px 48px rgba(36, 72, 58, 0.28)",
    "0px 24px 56px rgba(36, 72, 58, 0.32)",
    "0px 2px 8px rgba(186, 105, 53, 0.08)",
    "0px 4px 12px rgba(186, 105, 53, 0.12)",
    "0px 8px 24px rgba(186, 105, 53, 0.16)",
    "0px 12px 32px rgba(186, 105, 53, 0.2)",
    "0px 16px 40px rgba(186, 105, 53, 0.24)",
    "0px 20px 48px rgba(186, 105, 53, 0.28)",
    "0px 24px 56px rgba(186, 105, 53, 0.32)",
    "0px 28px 64px rgba(0, 0, 0, 0.15)",
    "0px 32px 72px rgba(0, 0, 0, 0.18)",
    "0px 36px 80px rgba(0, 0, 0, 0.21)",
    "0px 40px 88px rgba(0, 0, 0, 0.24)",
    "0px 44px 96px rgba(0, 0, 0, 0.27)",
    "0px 48px 104px rgba(0, 0, 0, 0.3)",
    "0px 52px 112px rgba(0, 0, 0, 0.33)",
    "0px 56px 120px rgba(0, 0, 0, 0.36)",
    "0px 60px 128px rgba(0, 0, 0, 0.39)",
    "0px 64px 136px rgba(0, 0, 0, 0.42)",
  ],
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition: "all 0.25s ease",
          border: "1px solid rgba(111, 90, 72, 0.12)",
          background: "#FFFFFF",
          boxShadow: "0 8px 24px rgba(43, 26, 18, 0.06)",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: "0 16px 36px rgba(36, 72, 58, 0.16)",
            border: "1px solid rgba(36, 72, 58, 0.22)",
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
          background: "linear-gradient(135deg, #24483A 0%, #3D6E56 100%)",
          boxShadow: "0 8px 20px rgba(36, 72, 58, 0.28)",
          "&:hover": {
            background: "linear-gradient(135deg, #16372A 0%, #24483A 100%)",
            boxShadow: "0 12px 28px rgba(36, 72, 58, 0.34)",
            transform: "translateY(-2px)",
          },
          "&:active": {
            transform: "translateY(-1px) scale(0.98)",
          },
        },
        outlined: {
          borderWidth: 2,
          borderColor: "rgba(36, 72, 58, 0.5)",
          color: "#24483A",
          "&:hover": {
            borderWidth: 2,
            borderColor: "#24483A",
            background: "rgba(36, 72, 58, 0.06)",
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
            background: "#FFFFFF",
            transition: "all 0.3s ease",
            "&:hover": {
              background: "rgba(255, 255, 255, 0.95)",
            },
            "&.Mui-focused": {
              background: "#FFFFFF",
              boxShadow: "0 0 0 4px rgba(36, 72, 58, 0.12)",
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          padding: "8px 4px",
          backdropFilter: "blur(10px)",
        },
        filled: {
          background: "linear-gradient(135deg, rgba(36, 72, 58, 0.12) 0%, rgba(186, 105, 53, 0.16) 100%)",
          border: "1px solid rgba(36, 72, 58, 0.18)",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: "rgba(255, 248, 236, 0.86)",
          backdropFilter: "blur(20px) saturate(180%)",
          boxShadow: "0 1px 0 0 rgba(111, 90, 72, 0.12)",
        },
      },
    },
  },
});

export default theme;
