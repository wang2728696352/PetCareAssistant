import React, { useEffect } from 'react';
import { FlatList, StyleSheet, Alert } from 'react-native'; // Добавляем Alert
import { List, Avatar, Card, Title, useTheme, IconButton } from 'react-native-paper'; // Добавляем IconButton
import { usePets } from '../context/PetContext'; // Импортируем хук

const PetsListScreen = ({ navigation }) => {
  const theme = useTheme();
  const { pets, deletePet } = usePets(); // Добавляем deletePet из контекста

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <IconButton
          icon="book-open-variant"
          size={24}
          onPress={() => navigation.navigate('PetKnowledge')}
          color="#FFFFFF"
          style={{ marginRight: 12 }}
        />
      ),
    });
  }, [navigation]);

  // Функция для подтверждения удаления
  const confirmDelete = (petId, petName) => {
    Alert.alert(
      'Удаление питомца',
      `Вы уверены, что хотите удалить ${petName}?`,
      [
        { text: 'Отмена', style: 'cancel' },
        { text: 'Удалить', style: 'destructive', onPress: () => deletePet(petId) }
      ]
    );
  };

  // Функция добавления нового питомца (теперь не нужна здесь - будет в контексте)
  // const addPet = (newPet) => { ... };

  const renderPetItem = ({ item }) => (
    <Card 
      style={[styles.card, { backgroundColor: theme.colors.surface }]}
      onPress={() => navigation.navigate('PetDetail', { pet: item })}
    >
      <Card.Content style={styles.cardContent}>
        <Avatar.Text 
          size={56} 
          label={item.avatar} 
          style={[styles.avatar, { backgroundColor: theme.colors.primary }]}
          color={theme.colors.onPrimary}
        />
        <Title style={[styles.title, { color: theme.colors.onSurface }]}>
          {item.name}
        </Title>
        {/* Добавляем иконку удаления */}
        <IconButton
          icon="delete"
          size={24}
          iconColor={theme.colors.error}
          style={styles.deleteButton}
          onPress={() => confirmDelete(item.id, item.name)} // Вызываем функцию подтверждения
        />
        <List.Item
          title="Порода"
          description={item.breed}
          left={props => <List.Icon {...props} icon="paw" />}
          style={styles.listItem}
        />
        <List.Item
          title="Возраст" 
          description={`${item.age} года`}
          left={props => <List.Icon {...props} icon="calendar" />}
          style={styles.listItem}
        />
      </Card.Content>
    </Card>
  );

  return (
    <FlatList
      data={pets} // Используем pets из контекста
      renderItem={renderPetItem}
      keyExtractor={item => item.id.toString()}
      contentContainerStyle={styles.container}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  card: {
    elevation: 4,
    borderRadius: 12,
  },
  cardContent: {
    alignItems: 'center',
    padding: 20,
  },
  avatar: {
    marginBottom: 16,
  },
  title: {
    marginBottom: 20,
    textAlign: 'center',
    fontSize: 20,
  },
  listItem: {
    paddingHorizontal: 0,
    minHeight: 40,
  },
  // Стиль для кнопки удаления
  deleteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
});

export default PetsListScreen;
