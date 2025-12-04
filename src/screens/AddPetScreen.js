import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Button, Title, useTheme } from 'react-native-paper';
import { usePets } from '../context/PetContext'; // Импортируем хук

const AddPetScreen = ({ navigation }) => {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  const { pets, setPets } = usePets(); // Получаем состояние и функцию обновления

  const handleSave = () => {
    const newId = Math.max(...pets.map(p => p.id), 0) + 1;
    
    const newPet = {
      id: newId,
      name: name.trim(),
      breed: breed.trim(), 
      age: parseInt(age) || 0,
      avatar: name.charAt(0).toUpperCase(),
    };
    
    // Обновляем состояние через контекст
    setPets(prevPets => [...prevPets, newPet]);
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Title style={[styles.title, { color: theme.colors.onBackground }]}>
        Добавить питомца
      </Title>
      
      <TextInput
        label="Имя *"
        value={name}
        onChangeText={setName}
        style={styles.input}
        mode="outlined"
      />
      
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
        onChangeText={setAge}
        style={styles.input}
        mode="outlined"
        keyboardType="numeric"
      />
      
      <Button
        mode="contained"
        onPress={handleSave}
        style={styles.button}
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
    marginBottom: 16,
  },
  button: {
    marginTop: 20,
  },
});

export default AddPetScreen;
