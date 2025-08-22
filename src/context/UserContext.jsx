import { createContext, useContext, useState } from 'react';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [token, setToken] = useState(() => sessionStorage.getItem('customerToken'));
  const [isLoggedIn, setIsLoggedIn] = useState(!!token);
  const [user, setUser] = useState(null);


  const login = (newToken) => {
    setToken(newToken);
    setIsLoggedIn(true);
    sessionStorage.setItem('token', newToken);
  };

  const logout = () => {
    setToken(null);
    setIsLoggedIn(false);
    setUser(null);
    sessionStorage.removeItem('token');
  };

  return (
    <UserContext.Provider value={{
      token,
      isLoggedIn,
      user,
      setUser,
      setToken: login,
      logout
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);