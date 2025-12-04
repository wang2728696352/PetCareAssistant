import React, { createContext, useState, useContext } from 'react';
import { petsData } from '../data/petsData';

// Создаем контекст
const PetContext = createContext();

// Создаем провайдер
export const PetProvider = ({ children }) => {
  const [pets, setPets] = useState(petsData);

  return (
    <PetContext.Provider value={{ pets, setPets }}>
      {children}
    </PetContext.Provider>
  );
};

// Создаем хук для удобного использования
export const usePets = () => {
  const context = useContext(PetContext);
  if (!context) {
    throw new Error('usePets must be used within a PetProvider');
  }
  return context;
};

export default PetContext;
