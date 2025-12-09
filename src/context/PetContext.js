import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { petsData } from '../data/petsData';
import NotificationService from '../services/NotificationService';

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
          const loadedPets = JSON.parse(storedPets);
          setPets(loadedPets);
          // 加载数据后调度所有通知
          await NotificationService.scheduleAllReminders(loadedPets);
        } else {
          // 如果没有存储的数据，使用默认数据并调度通知
          await NotificationService.scheduleAllReminders(petsData);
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
  const deletePet = async (id) => {
    // 取消该宠物的所有医疗记录通知
    const pet = pets.find(p => p.id === id);
    if (pet && pet.medicalRecords) {
      for (const record of pet.medicalRecords) {
        await NotificationService.cancelReminder(record.id, id);
      }
    }
    
    setPets(prevPets => prevPets.filter(pet => pet.id !== id));
  };

  // Функция для добавления медицинской записи
  const addMedicalRecord = async (petId, record) => {
    setPets(prevPets => {
      const updatedPets = prevPets.map(pet =>
        pet.id === petId
          ? {
              ...pet,
              medicalRecords: [...(pet.medicalRecords || []), record],
            }
          : pet
      );
      
      // 异步调度新记录的通知
      const pet = updatedPets.find(p => p.id === petId);
      if (pet && record.nextReminder) {
        NotificationService.scheduleReminder(
          { ...record, petId },
          pet.name
        ).catch(error => {
          console.error('调度通知失败:', error);
        });
      }
      
      return updatedPets;
    });
  };

  // Функция для обновления медицинской записи
  const updateMedicalRecord = async (petId, recordId, updatedRecord) => {
    setPets(prevPets => {
      const updatedPets = prevPets.map(pet =>
        pet.id === petId
          ? {
              ...pet,
              medicalRecords: (pet.medicalRecords || []).map(record =>
                record.id === recordId ? updatedRecord : record
              ),
            }
          : pet
      );
      
      // 取消旧通知并调度新通知
      const pet = updatedPets.find(p => p.id === petId);
      if (pet) {
        // 取消旧通知
        NotificationService.cancelReminder(recordId, petId).catch(error => {
          console.error('取消通知失败:', error);
        });
        
        // 如果有新的提醒日期，调度新通知
        if (updatedRecord.nextReminder) {
          NotificationService.scheduleReminder(
            { ...updatedRecord, petId },
            pet.name
          ).catch(error => {
            console.error('调度通知失败:', error);
          });
        }
      }
      
      return updatedPets;
    });
  };

  // Функция для удаления медицинской записи
  const deleteMedicalRecord = async (petId, recordId) => {
    // 取消相关通知
    await NotificationService.cancelReminder(recordId, petId);
    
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
