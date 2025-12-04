import { createStackNavigator } from '@react-navigation/stack';
import PetsListScreen from '../screens/PetsListScreen';
import PetDetailScreen from '../screens/PetDetailScreen';
import AddPetScreen from '../screens/AddPetScreen';
import { IconButton } from 'react-native-paper';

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
        options={({ navigation }) => ({
          title: 'Мои питомцы',
          headerRight: () => (
            <IconButton
              icon="plus"
              size={24}
              onPress={() => navigation.navigate('AddPet')} // Простой переход
              style={{ marginRight: 16 }}
              color="#FFFFFF"
            />
          ),
        })}
      />
      <Stack.Screen
        name="PetDetail"
        component={PetDetailScreen}
        options={{ title: 'Карточка питомца' }}
      />
      <Stack.Screen
        name="AddPet"
        component={AddPetScreen}
        options={{ title: 'Добавить питомца' }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
