import { createStackNavigator } from '@react-navigation/stack';
import PetsListScreen from '../screens/PetsListScreen';
import PetDetailScreen from '../screens/PetDetailScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="PetsList"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2E7D32', // Явно зелёный из темы
        },
        headerTintColor: '#FFFFFF', // Явно белый для контраста
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="PetsList"
        component={PetsListScreen}
        options={{ title: 'Мои питомцы' }}
      />
      <Stack.Screen
        name="PetDetail"
        component={PetDetailScreen}
        options={{ title: 'Карточка питомца' }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
