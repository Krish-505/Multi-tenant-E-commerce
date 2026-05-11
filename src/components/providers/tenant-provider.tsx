'use client';

import React, { createContext, useContext, ReactNode } from 'react';

interface TenantContextProps {
  tenantId: number;
  slug: string;
  name: string;
}

const TenantContext = createContext<TenantContextProps | undefined>(undefined);

export function TenantProvider({ children, tenant }: { children: ReactNode; tenant: TenantContextProps }) {
  return <TenantContext.Provider value={tenant}>{children}</TenantContext.Provider>;
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenant must be used within a TenantProvider');
  }
  return context;
}
