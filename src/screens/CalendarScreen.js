import React, { useEffect, useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { useNavigation } from '@react-navigation/native';
import {
  Button,
  Card,
  Chip,
  Divider,
  IconButton,
  List,
  Menu,
  Modal,
  Portal,
  Provider,
  Snackbar,
  Text,
  Title,
  useTheme,
} from 'react-native-paper';
import { usePets } from '../context/PetContext';

LocaleConfig.locales['ru'] = {
  monthNames: [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
  ],
  monthNamesShort: [
    'Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн',
    'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек',
  ],
  dayNames: [
    'Воскресенье', 'Понедельник', 'Вторник', 'Среда',
    'Четверг', 'Пятница', 'Суббота',
  ],
  dayNamesShort: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
  today: 'Сегодня',
};
LocaleConfig.defaultLocale = 'ru';

const typeColors = {
  'Вакцина': '#1E88E5',
  'Дегельминтизация': '#6D4C41',
  'Осмотр': '#43A047',
  'Операция': '#E53935',
  'Другое': '#8E24AA',
  default: '#546E7A',
};

const formatDateHuman = (dateString) => {
  if (!dateString) return '';
  const safeDate = new Date(dateString);
  if (Number.isNaN(safeDate.getTime())) return dateString;
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(safeDate);
};

const groupByDate = (records) =>
  records.reduce((acc, record) => {
    if (!record.date) return acc;
    if (!acc[record.date]) acc[record.date] = [];
    acc[record.date].push(record);
    return acc;
  }, {});

const CalendarScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { pets, allMedicalRecords } = usePets();

  const today = new Date().toISOString().split('T')[0];
  // 初始不选中任何日期，避免今天被默认圈住
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedPetId, setSelectedPetId] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentDayRecords, setCurrentDayRecords] = useState([]);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [petMenuVisible, setPetMenuVisible] = useState(false);

  const filteredRecords = useMemo(
    () =>
      selectedPetId
        ? allMedicalRecords.filter(record => record.petId === selectedPetId)
        : allMedicalRecords,
    [allMedicalRecords, selectedPetId]
  );

  const recordsByDate = useMemo(
    () => groupByDate(filteredRecords),
    [filteredRecords]
  );

  useEffect(() => {
    if (selectedDate) {
      setCurrentDayRecords(recordsByDate[selectedDate] || []);
    } else {
      setCurrentDayRecords([]);
    }
  }, [recordsByDate, selectedDate]);

  const markedDates = useMemo(() => {
    const result = Object.entries(recordsByDate).reduce((acc, [date, records]) => {
      const dots = records
        .map(record => ({
          color: typeColors[record.type] || typeColors.default,
        }))
        .slice(0, 4);

      // 有事件的日期使用更明显的标记
      const isSelected = selectedDate === date;
      acc[date] = {
        marked: true,
        dots,
        // 只有被选中的日期才显示选中状态
        ...(isSelected
          ? { 
              selected: true, 
              selectedColor: theme.colors.primary,
              selectedTextColor: '#ffffff',
            }
          : {}),
      };
      return acc;
    }, {});

    // 如果选中的日期没有事件，也要标记为选中
    if (selectedDate && !result[selectedDate]) {
      result[selectedDate] = {
        selected: true,
        selectedColor: theme.colors.primary,
        selectedTextColor: '#ffffff',
      };
    }
    return result;
  }, [recordsByDate, selectedDate, theme.colors.primary]);

  const handleDayPress = (day) => {
    const date = day.dateString;
    setSelectedDate(date);
    setCurrentDayRecords(recordsByDate[date] || []);
    setModalVisible(true);
  };

  const handleAddFromCalendar = () => {
    // 如果没有选择日期，使用今天
    const targetDate = selectedDate || today;
    
    // 如果没有选择宠物，但只有一个宠物，自动选择它
    let targetPetId = selectedPetId;
    if (!targetPetId && pets.length === 1) {
      targetPetId = pets[0].id;
    }
    
    if (!targetPetId) {
      setSnackbarMessage('Пожалуйста, выберите питомца');
      // 如果菜单未打开，打开菜单让用户选择
      if (!petMenuVisible) {
        setPetMenuVisible(true);
      }
      return;
    }
    
    // 立即关闭Modal，然后导航
    setModalVisible(false);
    
    // 使用setTimeout确保Modal关闭后再导航，避免延迟
    setTimeout(() => {
      navigation.navigate('AddMedicalRecord', {
        petId: targetPetId,
        prefillDate: targetDate,
      });
    }, 100);
  };

  const handleOpenRecord = (record) => {
    navigation.navigate('MedicalRecordDetail', {
      record,
      petName: record.petName,
      petId: record.petId,
    });
    setModalVisible(false);
  };

  const handleEditRecord = (record) => {
    navigation.navigate('AddMedicalRecord', {
      petId: record.petId,
      prefillDate: record.date,
      recordToEdit: record,
    });
    setModalVisible(false);
  };

  const currentPetName = selectedPetId
    ? pets.find(pet => pet.id === selectedPetId)?.name || ''
    : 'Все питомцы';

  return (
    <Provider>
      <ScrollView 
        style={[styles.container, { backgroundColor: theme.colors.background }]}
        contentContainerStyle={styles.contentContainer}
      >
      <View style={styles.headerRow}>
        <Title style={[styles.title, { color: theme.colors.onBackground }]}>
          Календарь
        </Title>
        <Chip
          icon="paw"
          onPress={() => setSelectedPetId(null)}
          selected={!selectedPetId}
          style={styles.allChip}
        >
          Все
        </Chip>
      </View>

      <Card style={styles.controlsCard} mode="elevated">
        <Card.Content style={styles.controlsContent}>
          <View style={styles.row}>
            <View style={styles.flexButton}>
              <Menu
                visible={petMenuVisible}
                onDismiss={() => {
                  setPetMenuVisible(false);
                }}
                anchor={
                  <Button
                    mode="outlined"
                    icon="paw"
                    onPress={() => {
                      // 切换菜单状态，确保每次点击都能响应
                      setPetMenuVisible(prev => !prev);
                    }}
                    style={{ flex: 1 }}
                  >
                    {currentPetName || 'Выберите питомца'}
                  </Button>
                }
              >
                <Menu.Item
                  onPress={() => {
                    setSelectedPetId(null);
                    // 使用setTimeout确保状态更新后再关闭菜单
                    setTimeout(() => {
                      setPetMenuVisible(false);
                    }, 100);
                  }}
                  title="Все питомцы"
                  leadingIcon={!selectedPetId ? 'check' : undefined}
                />
                <Divider />
                {pets.length === 0 ? (
                  <Menu.Item
                    title="Нет питомцев"
                    disabled
                  />
                ) : (
                  pets.map(pet => (
                    <Menu.Item
                      key={pet.id}
                      onPress={() => {
                        setSelectedPetId(pet.id);
                        // 使用setTimeout确保状态更新后再关闭菜单
                        setTimeout(() => {
                          setPetMenuVisible(false);
                        }, 100);
                      }}
                      title={pet.name}
                      leadingIcon={selectedPetId === pet.id ? 'check' : undefined}
                    />
                  ))
                )}
              </Menu>
            </View>
            <Button
              mode="contained"
              icon="plus"
              onPress={handleAddFromCalendar}
              style={styles.flexButton}
            >
              Добавить запись
            </Button>
          </View>
          <Text style={[styles.caption, { color: theme.colors.onSurfaceVariant }]}>
            Выделите день, чтобы посмотреть записи или добавить новую.
          </Text>
        </Card.Content>
      </Card>

      <Calendar
        current={selectedDate || today}
        onDayPress={handleDayPress}
        markedDates={markedDates}
        markingType="multi-dot"
        firstDay={1}
        enableSwipeMonths={true}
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
        style={styles.calendar}
      />

      {selectedDate && (
        <Card style={styles.dayCard} mode="elevated">
          <Card.Title
            title={formatDateHuman(selectedDate)}
            subtitle={currentPetName}
            left={(props) => <IconButton {...props} icon="calendar" />}
          />
          <Divider />
          <Card.Content>
            {currentDayRecords.length === 0 ? (
              <Text style={{ color: theme.colors.onSurfaceVariant }}>
                Записей нет. Нажмите на дату, чтобы добавить запись.
              </Text>
            ) : (
              currentDayRecords.map(record => (
                <List.Item
                  key={record.id}
                  title={`${record.type || 'Запись'} — ${record.petName || ''}`}
                  description={record.description}
                  onPress={() => handleOpenRecord(record)}
                  left={props => (
                    <List.Icon
                      {...props}
                      color={typeColors[record.type] || typeColors.default}
                      icon="circle"
                    />
                  )}
                  right={props => (
                    <IconButton
                      {...props}
                      icon="pencil"
                      onPress={() => handleEditRecord(record)}
                    />
                  )}
                />
              ))
            )}
          </Card.Content>
        </Card>
      )}

      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[
            styles.modalContainer,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <ScrollView 
            style={styles.modalScrollView}
            contentContainerStyle={styles.modalScrollContent}
          >
          <View style={styles.modalHeader}>
            <Title style={{ color: theme.colors.onSurface }}>
              {selectedDate ? formatDateHuman(selectedDate) : 'Выберите дату'}
            </Title>
            <IconButton icon="close" onPress={() => setModalVisible(false)} />
          </View>
            <Button
              mode="contained"
              icon="plus"
              onPress={() => {
                // 立即响应，不等待
                handleAddFromCalendar();
              }}
              style={styles.modalButton}
            >
              Добавить запись
            </Button>
            <Divider style={styles.modalDivider} />
            {!selectedDate ? (
              <View style={styles.emptyState}>
                <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
                  Пожалуйста, выберите дату на календаре.
                </Text>
              </View>
            ) : currentDayRecords.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>
                  Нет записей на этот день.
                </Text>
                <Text style={[styles.emptyHint, { color: theme.colors.onSurfaceVariant }]}>
                  Нажмите "Добавить запись", чтобы создать новую запись.
                </Text>
              </View>
            ) : (
              <View>
                <Text style={[styles.recordsCount, { color: theme.colors.onSurface }]}>
                  Записей: {currentDayRecords.length}
                </Text>
                {currentDayRecords.map(record => (
                  <Card key={record.id} style={styles.recordCard} mode="elevated">
                    <Card.Title
                      title={record.type || 'Запись'}
                      subtitle={record.petName}
                      left={(props) => (
                        <List.Icon
                          {...props}
                          color={typeColors[record.type] || typeColors.default}
                          icon="circle"
                        />
                      )}
                      right={(props) => (
                        <IconButton
                          {...props}
                          icon="pencil"
                          onPress={() => handleEditRecord(record)}
                        />
                      )}
                    />
                    <Card.Content>
                      <Text style={{ color: theme.colors.onSurface }}>
                        {record.description}
                      </Text>
                      {record.vet ? (
                        <Text style={[styles.meta, { color: theme.colors.onSurfaceVariant }]}>
                          Ветеринар: {record.vet}
                        </Text>
                      ) : null}
                      {record.nextReminder ? (
                        <Text style={[styles.meta, { color: theme.colors.primary }]}>
                          Следующее напоминание: {formatDateHuman(record.nextReminder)}
                        </Text>
                      ) : null}
                    </Card.Content>
                    <Card.Actions>
                      <Button onPress={() => handleOpenRecord(record)}>
                        Подробнее
                      </Button>
                    </Card.Actions>
                  </Card>
                ))}
              </View>
            )}
          </ScrollView>
        </Modal>
      </Portal>

      <Snackbar
        visible={Boolean(snackbarMessage)}
        onDismiss={() => setSnackbarMessage('')}
        duration={2500}
      >
        {snackbarMessage}
      </Snackbar>
    </ScrollView>
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
  },
  allChip: {
    marginLeft: 8,
  },
  controlsCard: {
    borderRadius: 12,
  },
  controlsContent: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  flexButton: {
    flex: 1,
  },
  caption: {
    fontSize: 12,
  },
  calendar: {
    borderRadius: 12,
    elevation: 2,
    overflow: 'hidden',
  },
  dayCard: {
    borderRadius: 12,
  },
  modalContainer: {
    margin: 16,
    padding: 0,
    borderRadius: 16,
    maxHeight: '80%',
  },
  modalScrollView: {
    maxHeight: '100%',
  },
  modalScrollContent: {
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalButton: {
    marginTop: 8,
    marginBottom: 8,
  },
  modalDivider: {
    marginVertical: 12,
  },
  emptyState: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 14,
    textAlign: 'center',
  },
  recordsCount: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  recordCard: {
    marginBottom: 12,
    borderRadius: 12,
  },
  meta: {
    marginTop: 6,
    fontSize: 12,
  },
});

export default CalendarScreen;
