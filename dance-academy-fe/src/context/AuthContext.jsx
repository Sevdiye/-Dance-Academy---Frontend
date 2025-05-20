import React, { createContext, useState, useEffect } from 'react';
import TokenService from '../api/token';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [claims, setClaims] = useState(null);

  const isTokenExpired = (claims) => {
    if (!claims || !claims.exp) return true;
    return Date.now() >= claims.exp * 1000;
  };

  useEffect(() => {
    const storedClaims = TokenService.getClaims();
    if (storedClaims && !isTokenExpired(storedClaims)) {
      setClaims(storedClaims);
    } else {
      TokenService.clear();
      setClaims(null);
    }
  }, []);

  const signIn = (accessToken) => {
    const userClaims = TokenService.setAccessToken(accessToken);
    setClaims(userClaims);
  };

  const signOut = () => {
    TokenService.clear();
    setClaims(null);
  }

  return (
    <AuthContext.Provider value={{ claims, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};