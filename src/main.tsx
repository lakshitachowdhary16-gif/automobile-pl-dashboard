import React from 'react';
import ReactDOM from 'react-dom/client';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import App from './App';
import './styles.css';

const theme = createTheme({
  palette: {
    primary: { main: '#164a63', dark: '#0b2f42' },
    secondary: { main: '#0f766e' },
    success: { main: '#12805c' },
    warning: { main: '#b7791f' },
    error: { main: '#b42318' },
    background: { default: '#f5f7f8', paper: '#ffffff' }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 12,
    h6: { fontSize: 16, fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 700 }
  },
  components: {
    MuiButton: { defaultProps: { size: 'small' }, styleOverrides: { root: { borderRadius: 6 } } },
    MuiSelect: { defaultProps: { size: 'small' } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiAccordion: { styleOverrides: { root: { borderRadius: 6, boxShadow: '0 1px 5px rgba(15, 23, 42, .08)' } } },
    MuiTableCell: { styleOverrides: { root: { padding: '5px 8px', fontSize: 12 } } },
    MuiCard: { styleOverrides: { root: { borderRadius: 8, boxShadow: '0 1px 8px rgba(15, 23, 42, .08)' } } }
  }
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
