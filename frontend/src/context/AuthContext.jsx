import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem('medislot_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => localStorage.getItem('medislot_token') || null);
  const [role, setRole] = useState(() => localStorage.getItem('medislot_role') || null);

  const login = (userData, jwtToken) => {
    const userRole = userData?.role || null;
    setUser(userData);
    setToken(jwtToken);
    setRole(userRole);
    localStorage.setItem('medislot_user', JSON.stringify(userData));
    localStorage.setItem('medislot_token', jwtToken);
    if (userRole) {
      localStorage.setItem('medislot_role', userRole);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('medislot_user');
    localStorage.removeItem('medislot_token');
    localStorage.removeItem('medislot_role');
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}

export default AuthContext;
