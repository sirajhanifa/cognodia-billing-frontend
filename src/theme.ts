import { createTheme } from '@mui/material/styles'

// Light blue steps, same as the student portal
export const sky = {
  50: '#f3f8fe',
  100: '#e8f3fd',
  200: '#d6e7f8',
  300: '#b8d6f2',
  700: '#1976d2',
  800: '#1565c0',
}

// Light blue and white theme. Change colors here and the whole app updates.
export const theme = createTheme({
  palette: {
    primary: { main: sky[700], dark: sky[800] },
    error: { main: '#c42b2b' },
    background: { default: sky[50], paper: '#ffffff' },
    text: { primary: '#1f4f7f', secondary: '#4a7099' },
    divider: sky[200],
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: '"SF Pro Display", -apple-system, BlinkMacSystemFont, "Roboto", sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    button: { textTransform: 'none', fontWeight: 700 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { padding: '8px 18px' } },
    },
    MuiPaper: {
      // flat cards with a thin border and soft shadow
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${sky[200]}`,
          boxShadow: '0 4px 20px rgba(30, 136, 229, 0.06)',
        },
      },
    },
  },
})
