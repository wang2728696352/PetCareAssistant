import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Card, Title, Paragraph, Avatar, useTheme, Button } from 'react-native-paper';

const PetDetailScreen = ({ route, navigation }) => {
  const { pet } = route.params;
  const theme = useTheme();
  const medicalRecords = pet.medicalRecords || [];

  const renderRecord = ({ item }) => (
    <Card 
      style={[styles.recordCard, { backgroundColor: theme.colors.surface }]}
      onPress={() => navigation.navigate('MedicalRecordDetail', { 
        record: item, 
        petName: pet.name,
        petId: pet.id
      })}
    >
      <Card.Content>
        <Paragraph style={{ color: theme.colors.onSurface }}>
          {item.date} · {item.type}
        </Paragraph>
        <Paragraph style={{ color: theme.colors.onSurface }}>
          {item.description}
        </Paragraph>
      </Card.Content>
    </Card>
  );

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
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Title style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>
            Медицинские записи
          </Title>
          <Button
            mode="contained"
            icon="plus"
            onPress={() => navigation.navigate('AddMedicalRecord', { petId: pet.id })}
            style={styles.addButton}
            compact
          >
            Добавить запись
          </Button>
        </View>
        {medicalRecords.length > 0 ? (
          <FlatList
            data={medicalRecords}
            renderItem={renderRecord}
            keyExtractor={(item) => item.id.toString()}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            contentContainerStyle={styles.recordList}
          />
        ) : (
          <Paragraph style={[styles.emptyText, { color: theme.colors.onSurface }]}>
            Нет медицинских записей
          </Paragraph>
        )}
      </View>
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
  },
  section: {
    marginTop: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    flex: 1,
  },
  addButton: {
    marginLeft: 8,
  },
  recordList: {
    gap: 12,
  },
  recordCard: {
    elevation: 2,
    borderRadius: 10,
  },
  separator: {
    height: 8,
  },
  emptyText: {
    textAlign: 'center',
  },
});

export default PetDetailScreen;
