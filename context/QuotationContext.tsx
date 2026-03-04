import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import type { Quotation, QuotationStatus } from '@/types';
import { loadQuotations, saveQuotations } from '@/src/utils/localJsonStorage';

interface QuotationContextType {
  quotations: Quotation[];
  addQuotation: (q: Omit<Quotation, 'id'>) => Quotation;
  updateQuotationStatus: (id: string, status: QuotationStatus, storeResponse?: string, totalQuoted?: number) => void;
  getQuotation: (id: string) => Quotation | undefined;
  getPendingCount: () => number;
}

const QuotationContext = createContext<QuotationContextType>({
  quotations: [],
  addQuotation: () => ({} as Quotation),
  updateQuotationStatus: () => {},
  getQuotation: () => undefined,
  getPendingCount: () => 0,
});

export const useQuotations = () => useContext(QuotationContext);

export const QuotationProvider = ({ children }: { children: React.ReactNode }) => {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const hydrate = async () => {
      const stored = await loadQuotations();
      setQuotations(stored);
      hydratedRef.current = true;
    };
    hydrate();
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    saveQuotations(quotations);
  }, [quotations]);

  const addQuotation = useCallback((q: Omit<Quotation, 'id'>): Quotation => {
    const id = `QOT${Date.now()}`;
    const quotation: Quotation = { ...q, id };
    setQuotations(prev => [quotation, ...prev]);
    return quotation;
  }, []);

  const updateQuotationStatus = useCallback(
    (id: string, status: QuotationStatus, storeResponse?: string, totalQuoted?: number) => {
      setQuotations(prev =>
        prev.map(q =>
          q.id === id
            ? {
                ...q,
                status,
                storeResponse: storeResponse ?? q.storeResponse,
                totalQuoted: totalQuoted ?? q.totalQuoted,
                updatedAt: new Date().toISOString(),
              }
            : q
        )
      );
    },
    []
  );

  const getQuotation = useCallback(
    (id: string) => quotations.find(q => q.id === id),
    [quotations]
  );

  const getPendingCount = () => quotations.filter(q => q.status === 'pending').length;

  return (
    <QuotationContext.Provider
      value={{ quotations, addQuotation, updateQuotationStatus, getQuotation, getPendingCount }}
    >
      {children}
    </QuotationContext.Provider>
  );
};
