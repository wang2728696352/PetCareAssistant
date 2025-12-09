import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Title, useTheme } from 'react-native-paper';

const CalendarScreen = () => {
  const theme = useTheme();

  // Get current date and tomorrow's date for marking
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  // Format dates as YYYY-MM-DD strings
  const todayStr = today.toISOString().split('T')[0];
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  // Marked dates configuration
  const markedDates = {
    [todayStr]: {
      selected: true,
      selectedColor: theme.colors.primary,
      dotColor: theme.colors.primary,
      marked: true
    },
    [tomorrowStr]: {
      selected: true,
      selectedColor: theme.colors.accent,
      dotColor: theme.colors.accent,
      marked: true
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Title style={[styles.title, { color: theme.colors.onBackground }]}>
        Календарь
      </Title>
      <Calendar
        current={todayStr}
        markedDates={markedDates}
        theme={{
          calendarBackground: theme.colors.surface,
          textSectionTitleColor: theme.colors.onSurface,
          dayTextColor: theme.colors.onSurface,
          todayTextColor: theme.colors.primary,
          selectedDayBackgroundColor: theme.colors.primary,
          selectedDayTextColor: '#ffffff',
          arrowColor: theme.colors.primary,
          monthTextColor: theme.colors.onSurface,
          textDayFontWeight: '300',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: '300'
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    marginBottom: 20,
    textAlign: 'center',
    fontSize: 24,
  },
});

export default CalendarScreen;
