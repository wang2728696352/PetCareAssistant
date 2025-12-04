import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Title, Paragraph, Avatar, useTheme } from 'react-native-paper';

const PetDetailScreen = ({ route }) => {
  const { pet } = route.params;
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      <Card style={styles.card}>
        <Card.Content style={styles.cardContent}>
          <Avatar.Text 
            size={64} 
            label={pet.avatar} 
            style={[styles.avatar, { backgroundColor: theme.colors.primary }]}
            color={theme.colors.onPrimary}
          />
          <Title style={[styles.title, { color: theme.colors.onSurface }]}>
            {pet.name}
          </Title>
          <Paragraph style={{ color: theme.colors.onSurface }}>
            Вид: {pet.type}
          </Paragraph>
          <Paragraph style={{ color: theme.colors.onSurface }}>
            Порода: {pet.breed}
          </Paragraph>
          <Paragraph style={{ color: theme.colors.onSurface }}>
            Возраст: {pet.age} года
          </Paragraph>
          <Paragraph style={{ color: theme.colors.onSurface }}>
            Последняя прививка: {pet.lastVaccination}
          </Paragraph>
          <Paragraph style={{ color: theme.colors.onSurface }}>
            Следующая прививка: {pet.nextVaccination}
          </Paragraph>
        </Card.Content>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    elevation: 4,
  },
  cardContent: {
    alignItems: 'center',
  },
  avatar: {
    marginBottom: 16,
  },
  title: {
    marginBottom: 16,
    textAlign: 'center',
  }
});

export default PetDetailScreen;
