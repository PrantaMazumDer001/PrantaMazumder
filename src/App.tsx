import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider } from './context/AuthContext';
import { PortfolioProvider } from './context/PortfolioContext';
import { ThemeProvider } from './context/ThemeContext';
import { AdminPage } from './pages/AdminPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { PortfolioPage } from './pages/PortfolioPage';

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <PortfolioProvider>
            <HashRouter>
              <Routes>
                <Route path="/" element={<PortfolioPage />} />
                <Route path="/certificates" element={<CertificatesPage />} />
                <Route path="/admin/*" element={<AdminPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </HashRouter>
          </PortfolioProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
