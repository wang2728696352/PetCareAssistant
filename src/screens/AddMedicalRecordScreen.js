import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { 
  TextInput, 
  Button, 
  Title, 
  useTheme, 
  Text,
  Card,
  List,
  Portal,
  Provider
} from 'react-native-paper';
import { Calendar } from 'react-native-calendars';
import { usePets } from '../context/PetContext';

const AddMedicalRecordScreen = ({ route, navigation }) => {
  const { petId, prefillDate, recordToEdit } = route.params || {};
  const theme = useTheme();
  const { pets, addMedicalRecord, updateMedicalRecord } = usePets();
  
  const [date, setDate] = useState(recordToEdit?.date || prefillDate || '');
  const [type, setType] = useState(recordToEdit?.type || '');
  const [description, setDescription] = useState(recordToEdit?.description || '');
  const [vet, setVet] = useState(recordToEdit?.vet || '');
  const [nextReminder, setNextReminder] = useState(recordToEdit?.nextReminder || '');
  const [errors, setErrors] = useState({});
  const [typeModalVisible, setTypeModalVisible] = useState(false);
  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [nextReminderModalVisible, setNextReminderModalVisible] = useState(false);

  const isEdit = Boolean(recordToEdit);

  const typeOptions = ['Вакцина', 'Дегельминтизация', 'Осмотр', 'Операция', 'Другое'];

  const validateDate = (dateString) => {
    if (!dateString || !dateString.trim()) {
      return 'Дата обязательна';
    }
    return '';
  };

  const validateField = (field, value) => {
    let error = '';
    
    switch (field) {
      case 'date':
        error = validateDate(value);
        break;
      case 'type':
        if (!value.trim()) {
          error = 'Тип обязателен';
        }
        break;
      case 'description':
        if (!value.trim()) {
          error = 'Описание обязательно';
        }
        break;
      default:
        break;
    }
    
    return error;
  };

  const handleChangeText = (field, setter) => (text) => {
    setter(text);
    // 清除之前的错误，在用户输入时不显示错误
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleDateSelect = (selectedDate) => {
    const formattedDate = selectedDate.dateString;
    setDate(formattedDate);
    setDateModalVisible(false);
    const error = validateField('date', formattedDate);
    setErrors(prev => ({ ...prev, date: error }));
  };

  const handleNextReminderSelect = (selectedDate) => {
    const formattedDate = selectedDate.dateString;
    setNextReminder(formattedDate);
    setNextReminderModalVisible(false);
  };

  const handleSave = () => {
    const dateError = validateField('date', date);
    const typeError = validateField('type', type);
    const descriptionError = validateField('description', description);
    
    if (dateError || typeError || descriptionError) {
      setErrors({ 
        date: dateError, 
        type: typeError, 
        description: descriptionError 
      });
      return;
    }

    const targetPetId = petId || recordToEdit?.petId;
    const pet = pets.find(p => p.id === targetPetId);
    if (!pet || !targetPetId) {
      return;
    }

    const normalizedRecord = {
      id: recordToEdit?.id || `${targetPetId}-${Date.now()}`,
      date: date.trim(),
      type: type.trim(),
      description: description.trim(),
      vet: vet.trim() || undefined,
      nextReminder: nextReminder.trim() || undefined,
      petId: targetPetId,
    };

    if (isEdit) {
      updateMedicalRecord(targetPetId, recordToEdit.id, normalizedRecord);
    } else {
      addMedicalRecord(targetPetId, normalizedRecord);
    }
    navigation.goBack();
  };

  const hasErrors = Boolean(errors.date) || Boolean(errors.type) || Boolean(errors.description);

  return (
    <Provider>
      <ScrollView 
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        contentContainerStyle={styles.contentContainer}
      >
        <Title style={[styles.title, { color: theme.colors.onBackground }]}>
          {isEdit ? 'Редактировать запись' : 'Добавить медицинскую запись'}
        </Title>
        
        <Card style={styles.card}>
          <Card.Content>
            <TouchableOpacity onPress={() => setDateModalVisible(true)}>
              <TextInput
                label="Дата *"
                value={date}
                style={styles.input}
                mode="outlined"
                editable={false}
                right={<TextInput.Icon icon="calendar" />}
                error={!!errors.date}
                pointerEvents="none"
              />
            </TouchableOpacity>
            {errors.date && (
              <Text style={[styles.errorText, { color: theme.colors.error }]}>
                {errors.date}
              </Text>
            )}

            <Portal>
              <Modal
                visible={dateModalVisible}
                onDismiss={() => setDateModalVisible(false)}
                contentContainerStyle={styles.modalContainer}
              >
                <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
                  <Title style={[styles.modalTitle, { color: theme.colors.onSurface }]}>
                    Выберите дату
                  </Title>
                  <Calendar
                    onDayPress={handleDateSelect}
                    markedDates={date ? { [date]: { selected: true, selectedColor: theme.colors.primary } } : {}}
                    theme={{
                      calendarBackground: theme.colors.surface,
                      textSectionTitleColor: theme.colors.onSurface,
                      dayTextColor: theme.colors.onSurface,
                      todayTextColor: theme.colors.primary,
                      selectedDayBackgroundColor: theme.colors.primary,
                      selectedDayTextColor: '#ffffff',
                      arrowColor: theme.colors.primary,
                      monthTextColor: theme.colors.onSurface,
                    }}
                  />
                  <Button onPress={() => setDateModalVisible(false)} style={styles.modalButton}>
                    Отмена
                  </Button>
                </View>
              </Modal>
            </Portal>

            <TouchableOpacity onPress={() => setTypeModalVisible(true)}>
              <TextInput
                label="Тип *"
                value={type}
                style={styles.input}
                mode="outlined"
                editable={false}
                right={<TextInput.Icon icon="menu-down" />}
                error={!!errors.type}
                pointerEvents="none"
              />
            </TouchableOpacity>
            {errors.type && (
              <Text style={[styles.errorText, { color: theme.colors.error }]}>
                {errors.type}
              </Text>
            )}

            <Portal>
              <Modal
                visible={typeModalVisible}
                onDismiss={() => setTypeModalVisible(false)}
                contentContainerStyle={styles.modalContainer}
              >
                <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
                  <Title style={[styles.modalTitle, { color: theme.colors.onSurface }]}>
                    Выберите тип
                  </Title>
                  <Card>
                    <Card.Content style={styles.listContent}>
                      {typeOptions.map((option) => (
                        <List.Item
                          key={option}
                          title={option}
                          onPress={() => {
                            setType(option);
                            setTypeModalVisible(false);
                            const error = validateField('type', option);
                            setErrors(prev => ({ ...prev, type: error }));
                          }}
                          right={type === option ? (props) => <List.Icon {...props} icon="check" /> : null}
                        />
                      ))}
                    </Card.Content>
                  </Card>
                  <Button onPress={() => setTypeModalVisible(false)} style={styles.modalButton}>
                    Отмена
                  </Button>
                </View>
              </Modal>
            </Portal>

            <TextInput
              label="Описание *"
              value={description}
              onChangeText={handleChangeText('description', setDescription)}
              style={styles.input}
              mode="outlined"
              multiline
              numberOfLines={3}
              error={!!errors.description}
            />
            {errors.description && (
              <Text style={[styles.errorText, { color: theme.colors.error }]}>
                {errors.description}
              </Text>
            )}

            <TextInput
              label="Ветеринар"
              value={vet}
              onChangeText={setVet}
              style={styles.input}
              mode="outlined"
              placeholder="Необязательно"
            />

            <TouchableOpacity onPress={() => setNextReminderModalVisible(true)}>
              <TextInput
                label="Дата следующего напоминания"
                value={nextReminder}
                style={styles.input}
                mode="outlined"
                editable={false}
                right={<TextInput.Icon icon="calendar" />}
                placeholder="Необязательно"
                pointerEvents="none"
              />
            </TouchableOpacity>

            <Portal>
              <Modal
                visible={nextReminderModalVisible}
                onDismiss={() => setNextReminderModalVisible(false)}
                contentContainerStyle={styles.modalContainer}
              >
                <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
                  <Title style={[styles.modalTitle, { color: theme.colors.onSurface }]}>
                    Выберите дату напоминания
                  </Title>
                  <Calendar
                    onDayPress={handleNextReminderSelect}
                    markedDates={nextReminder ? { [nextReminder]: { selected: true, selectedColor: theme.colors.primary } } : {}}
                    theme={{
                      calendarBackground: theme.colors.surface,
                      textSectionTitleColor: theme.colors.onSurface,
                      dayTextColor: theme.colors.onSurface,
                      todayTextColor: theme.colors.primary,
                      selectedDayBackgroundColor: theme.colors.primary,
                      selectedDayTextColor: '#ffffff',
                      arrowColor: theme.colors.primary,
                      monthTextColor: theme.colors.onSurface,
                    }}
                  />
                  <Button onPress={() => setNextReminderModalVisible(false)} style={styles.modalButton}>
                    Отмена
                  </Button>
                </View>
              </Modal>
            </Portal>
          </Card.Content>
        </Card>

        <Button
          mode="contained"
          onPress={handleSave}
          style={styles.button}
          disabled={hasErrors}
        >
          Сохранить
        </Button>
      </ScrollView>
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  title: {
    textAlign: 'center',
    marginBottom: 24,
    fontSize: 24,
  },
  card: {
    elevation: 2,
    marginBottom: 20,
  },
  input: {
    marginBottom: 8,
  },
  button: {
    marginTop: 8,
  },
  errorText: {
    fontSize: 12,
    marginBottom: 16,
    marginTop: -4,
    marginLeft: 12,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    padding: 20,
    margin: 20,
    borderRadius: 12,
    width: '90%',
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  modalButton: {
    marginTop: 16,
  },
  listContent: {
    padding: 0,
  },
});

export default AddMedicalRecordScreen;

