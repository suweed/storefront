import { createContext, useContext, useState } from 'react';

const ConfigurablesContext = createContext();

export const ConfigurablesProvider = ({ children }) => {
  const [configurables, setConfigurables] = useState([]);
  return (
    <ConfigurablesContext.Provider value={{ configurables, setConfigurables }}>
      {children}
    </ConfigurablesContext.Provider>
  );
};

export const useConfigurables = () => useContext(ConfigurablesContext);