import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider, MD3LightTheme } from 'react-native-paper';
import AppNavigator from './src/navigation/AppNavigator';

// Явно задаём зелёную тему для pet care приложения
const customTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#2E7D32',       // Тёмно-зелёный - ОСНОВНОЙ
    onPrimary: '#FFFFFF',     // Белый на зелёном
    primaryContainer: '#C8E6C9', // Светло-зелёный фон
    onPrimaryContainer: '#1B5E20', // Тёмно-зелёный текст
    secondary: '#FF9800',     // Оранжевый акцент
    onSecondary: '#FFFFFF',
    surface: '#F5F5F5',       // Светлый фон
    onSurface: '#212121',     // Тёмный текст
  },
};

export default function App() {
  return (
    <PaperProvider theme={customTheme}>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </PaperProvider>
  );
}
