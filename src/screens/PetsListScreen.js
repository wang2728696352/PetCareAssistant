import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { List, Avatar, Card, Title, useTheme } from 'react-native-paper';
import { usePets } from '../context/PetContext'; // Импортируем хук

const PetsListScreen = ({ navigation }) => {
  const theme = useTheme();
  const { pets } = usePets(); // Заменяем локальный useState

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
});

export default PetsListScreen;
