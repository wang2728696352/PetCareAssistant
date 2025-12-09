import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Button, Title, useTheme, Text } from 'react-native-paper'; // Добавляем Text
import { usePets } from '../context/PetContext'; // Импортируем хук

const AddPetScreen = ({ navigation }) => {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  const [errors, setErrors] = useState({}); // Состояние для ошибок
  const { pets, setPets } = usePets(); // Получаем состояние и функцию обновления

  // Функция валидации поля
  const validateField = (field, value) => {
    let error = '';
    
    switch (field) {
      case 'name':
        if (!value.trim()) {
          error = 'Имя обязательно';
        }
        break;
      case 'age':
        if (value && (isNaN(value) || parseInt(value) <= 0)) {
          error = 'Возраст должен быть числом больше 0';
        }
        break;
      default:
        break;
    }
    
    return error;
  };

  // Обработчик изменения текста с валидацией
  const handleChangeText = (field, setter) => (text) => {
    setter(text);
    
    // Валидируем поле и обновляем ошибки
    const error = validateField(field, text);
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const handleSave = () => {
    console.log('handleSave called');
    console.log('errors:', errors);
    console.log('hasErrors:', hasErrors);
    
    // Валидируем все поля перед сохранением
    const nameError = validateField('name', name);
    const ageError = validateField('age', age);
    
    // Проверяем, есть ли ошибки
    if (nameError || ageError) {
      console.log('Validation errors found, not saving');
      setErrors({ name: nameError, age: ageError });
      return; // Не сохраняем, если есть ошибки
    }
    
    console.log('No validation errors, proceeding with save');
    
    // Безопасное создание нового ID (обрабатываем пустой массив pets)
    const newId = pets.length > 0 ? Math.max(...pets.map(p => p.id)) + 1 : 1;
    
    const newPet = {
      id: newId,
      name: name.trim(),
      breed: breed.trim(), 
      age: parseInt(age) || 0,
      avatar: name.charAt(0).toUpperCase(),
      medicalRecords: [],
    };
    
    // Обновляем состояние через контекст
    setPets(prevPets => [...prevPets, newPet]);
    navigation.goBack();
  };

  // Проверяем, есть ли ошибки для блокировки кнопки
  const hasErrors = Boolean(errors.name) || Boolean(errors.age);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Title style={[styles.title, { color: theme.colors.onBackground }]}>
        Добавить питомца
      </Title>
      
      <TextInput
        label="Имя *"
        value={name}
        onChangeText={handleChangeText('name', setName)}
        style={styles.input}
        mode="outlined"
        error={!!errors.name} // Подсветка ошибки - исправлено на булево значение
      />
      {errors.name && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {errors.name}
        </Text>
      )}
      
      <TextInput
        label="Вид/Порода"
        value={breed}
        onChangeText={setBreed}
        style={styles.input}
        mode="outlined"
      />
      
      <TextInput
        label="Возраст"
        value={age}
        onChangeText={handleChangeText('age', setAge)}
        style={styles.input}
        mode="outlined"
        keyboardType="numeric"
        error={!!errors.age} // Подсветка ошибки - исправлено на булево значение
      />
      {errors.age && (
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {errors.age}
        </Text>
      )}
      
      <Button
        mode="contained"
        onPress={handleSave}
        style={styles.button}
        disabled={hasErrors} // Блокировка кнопки при ошибках
      >
        Сохранить
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 30,
    fontSize: 24,
  },
  input: {
    marginBottom: 8, // Уменьшаем отступ для места под ошибки
  },
  button: {
    marginTop: 20,
  },
  // Стиль для текста ошибок
  errorText: {
    fontSize: 12,
    marginBottom: 16,
    marginTop: -4,
  },
});

export default AddPetScreen;
