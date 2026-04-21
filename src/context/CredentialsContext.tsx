"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Credential = {
  id: string;
  name: string; // e.g., "My Personal Discord"
  value: string; // e.g., "https://discord.com/..."
  type: 'discord' | 'email' | 'sheet' | 'openai' | 'other';
};

interface CredentialsContextType {
  credentials: Credential[];
  addCredential: (cred: Omit<Credential, 'id'>) => void;
  removeCredential: (id: string) => void;
  getCredentialsByType: (type: string) => Credential[];
}

const CredentialsContext = createContext<CredentialsContextType | undefined>(undefined);

export function CredentialsProvider({ children }: { children: React.ReactNode }) {
  const [credentials, setCredentials] = useState<Credential[]>([]);

  // Load from LocalStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('autoflow_credentials');
    if (saved) setCredentials(JSON.parse(saved));
  }, []);

  // Save to LocalStorage whenever it changes
  useEffect(() => {
    if (credentials.length > 0) {
      localStorage.setItem('autoflow_credentials', JSON.stringify(credentials));
    }
  }, [credentials]);

  const addCredential = (cred: Omit<Credential, 'id'>) => {
    const newCred = { ...cred, id: Math.random().toString(36).substr(2, 9) };
    setCredentials((prev) => [...prev, newCred]);
  };

  const removeCredential = (id: string) => {
    setCredentials((prev) => prev.filter((c) => c.id !== id));
  };

  const getCredentialsByType = (type: string) => {
    // Map node types to credential types
    let searchType = type;
    if (type.includes('discord') || type.includes('webhook')) searchType = 'discord';
    if (type.includes('email') || type.includes('mail')) searchType = 'email';
    if (type.includes('sheet') || type.includes('excel')) searchType = 'sheet';
    
    return credentials.filter((c) => c.type === searchType);
  };

  return (
    <CredentialsContext.Provider value={{ credentials, addCredential, removeCredential, getCredentialsByType }}>
      {children}
    </CredentialsContext.Provider>
  );
}

export const useCredentials = () => {
  const context = useContext(CredentialsContext);
  if (!context) throw new Error('useCredentials must be used within a CredentialsProvider');
  return context;
};