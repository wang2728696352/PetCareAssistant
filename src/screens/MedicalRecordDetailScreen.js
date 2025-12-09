import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Title, Paragraph, useTheme, Divider, Button, IconButton } from 'react-native-paper';
import { usePets } from '../context/PetContext';

const MedicalRecordDetailScreen = ({ route, navigation }) => {
  const { record, petName, petId } = route.params;
  const theme = useTheme();
  const { deleteMedicalRecord } = usePets();

  const handleDelete = () => {
    Alert.alert(
      'Удаление записи',
      'Вы уверены, что хотите удалить эту медицинскую запись?',
      [
        {
          text: 'Отмена',
          style: 'cancel',
        },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => {
            deleteMedicalRecord(petId, record.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.colors.surface }]}
      contentContainerStyle={styles.contentContainer}
    >
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.headerRow}>
            <Title style={[styles.title, { color: theme.colors.onSurface }]}>
              Детали медицинской записи
            </Title>
            <IconButton
              icon="delete"
              iconColor={theme.colors.error}
              size={24}
              onPress={handleDelete}
            />
          </View>
          <Paragraph style={[styles.petName, { color: theme.colors.primary }]}>
            {petName}
          </Paragraph>
          
          <Divider style={styles.divider} />
          
          <View style={styles.infoRow}>
            <Paragraph style={[styles.label, { color: theme.colors.onSurface }]}>
              Дата:
            </Paragraph>
            <Paragraph style={[styles.value, { color: theme.colors.onSurface }]}>
              {record.date}
            </Paragraph>
          </View>

          <View style={styles.infoRow}>
            <Paragraph style={[styles.label, { color: theme.colors.onSurface }]}>
              Тип:
            </Paragraph>
            <Paragraph style={[styles.value, { color: theme.colors.onSurface }]}>
              {record.type}
            </Paragraph>
          </View>

          <View style={styles.infoRow}>
            <Paragraph style={[styles.label, { color: theme.colors.onSurface }]}>
              Описание:
            </Paragraph>
            <Paragraph style={[styles.value, { color: theme.colors.onSurface }]}>
              {record.description}
            </Paragraph>
          </View>

          <View style={styles.infoRow}>
            <Paragraph style={[styles.label, { color: theme.colors.onSurface }]}>
              Ветеринар:
            </Paragraph>
            <Paragraph style={[styles.value, { color: theme.colors.onSurface }]}>
              {record.vet || 'Не указано'}
            </Paragraph>
          </View>

          {record.nextReminder && (
            <View style={styles.infoRow}>
              <Paragraph style={[styles.label, { color: theme.colors.onSurface }]}>
                Следующее напоминание:
              </Paragraph>
              <Paragraph style={[styles.value, { color: theme.colors.primary }]}>
                {record.nextReminder}
              </Paragraph>
            </View>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  card: {
    elevation: 4,
    borderRadius: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
  },
  petName: {
    fontSize: 18,
    marginBottom: 16,
    fontWeight: '600',
  },
  divider: {
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    width: 100,
    flexShrink: 0,
  },
  value: {
    fontSize: 16,
    flex: 1,
    flexWrap: 'wrap',
  },
});

export default MedicalRecordDetailScreen;

