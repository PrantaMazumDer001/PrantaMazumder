import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { VERIFIED_BASELINE } from '../data/verifiedBaseline';
import { testConnection } from '../firebase';
import { fetchPublicPortfolioSnapshot } from '../services/firestoreService';
import type { PortfolioSnapshot } from '../types/portfolio';

interface PortfolioContextValue {
  data: PortfolioSnapshot;
  loading: boolean;
  refreshPublicData: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioSnapshot>(VERIFIED_BASELINE);
  const [loading, setLoading] = useState(true);

  const refreshPublicData = useCallback(async () => {
    try {
      const snapshot = await fetchPublicPortfolioSnapshot();
      setData(snapshot);
      // Sync document title & meta description dynamically
      if (snapshot.seo?.siteTitle) {
        document.title = snapshot.seo.siteTitle;
      }
      if (snapshot.seo?.metaDescription) {
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute('content', snapshot.seo.metaDescription);
      }
    } catch (err) {
      console.warn('Using verified baseline portfolio snapshot:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void testConnection();
    void refreshPublicData();
  }, [refreshPublicData]);

  return (
    <PortfolioContext.Provider value={{ data, loading, refreshPublicData }}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
