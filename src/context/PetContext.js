import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { petsData } from '../data/petsData';

// Создаем контекст
const PetContext = createContext();

// Создаем провайдер
export const PetProvider = ({ children }) => {
  const [pets, setPets] = useState(petsData);

  useEffect(() => {
    const loadPets = async () => {
      try {
        const storedPets = await AsyncStorage.getItem('pets');
        if (storedPets) {
          setPets(JSON.parse(storedPets));
        }
      } catch (error) {
        console.warn('Failed to load pets from storage', error);
      }
    };

    loadPets();
  }, []);

  useEffect(() => {
    const savePets = async () => {
      try {
        await AsyncStorage.setItem('pets', JSON.stringify(pets));
      } catch (error) {
        console.warn('Failed to save pets to storage', error);
      }
    };

    savePets();
  }, [pets]);

  // Собираем все медицинские записи в плоский список для календаря/фильтров
  const allMedicalRecords = useMemo(
    () =>
      pets.flatMap(pet =>
        (pet.medicalRecords || []).map(record => ({
          ...record,
          petId: pet.id,
          petName: pet.name,
        }))
      ),
    [pets]
  );

  // Удобный фильтр записей по питомцу
  const getMedicalRecordsByPet = (petId) =>
    allMedicalRecords.filter(record => record.petId === petId);

  // Функция для удаления питомца по ID
  const deletePet = (id) => {
    setPets(prevPets => prevPets.filter(pet => pet.id !== id));
  };

  // Функция для добавления медицинской записи
  const addMedicalRecord = (petId, record) => {
    setPets(prevPets =>
      prevPets.map(pet =>
        pet.id === petId
          ? {
              ...pet,
              medicalRecords: [...(pet.medicalRecords || []), record],
            }
          : pet
      )
    );
  };

  // Функция для обновления медицинской записи
  const updateMedicalRecord = (petId, recordId, updatedRecord) => {
    setPets(prevPets =>
      prevPets.map(pet =>
        pet.id === petId
          ? {
              ...pet,
              medicalRecords: (pet.medicalRecords || []).map(record =>
                record.id === recordId ? updatedRecord : record
              ),
            }
          : pet
      )
    );
  };

  // Функция для удаления медицинской записи
  const deleteMedicalRecord = (petId, recordId) => {
    setPets(prevPets =>
      prevPets.map(pet =>
        pet.id === petId
          ? {
              ...pet,
              medicalRecords: (pet.medicalRecords || []).filter(
                record => record.id !== recordId
              ),
            }
          : pet
      )
    );
  };

  return (
    <PetContext.Provider 
      value={{ 
        pets, 
        setPets, 
        allMedicalRecords,
        getMedicalRecordsByPet,
        deletePet,
        addMedicalRecord,
        updateMedicalRecord,
        deleteMedicalRecord,
      }}
    >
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
