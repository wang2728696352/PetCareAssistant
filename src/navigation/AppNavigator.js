import { createStackNavigator } from '@react-navigation/stack';
import { View } from 'react-native';
import PetsListScreen from '../screens/PetsListScreen';
import PetDetailScreen from '../screens/PetDetailScreen';
import AddPetScreen from '../screens/AddPetScreen';
import MedicalRecordDetailScreen from '../screens/MedicalRecordDetailScreen';
import AddMedicalRecordScreen from '../screens/AddMedicalRecordScreen';
import CalendarScreen from '../screens/CalendarScreen';
import PetKnowledgeScreen from '../screens/PetKnowledgeScreen';
import KnowledgeDetailScreen from '../screens/KnowledgeDetailScreen';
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
            <View style={{ flexDirection: 'row' }}>
              <IconButton
                icon="calendar"
                size={24}
                onPress={() => navigation.navigate('Calendar')}
                color="#FFFFFF"
              />
              <IconButton
                icon="plus"
                size={24}
                onPress={() => navigation.navigate('AddPet')}
                style={{ marginRight: 16 }}
                color="#FFFFFF"
              />
            </View>
          ),
        })}
      />
      <Stack.Screen
        name="PetKnowledge"
        component={PetKnowledgeScreen}
        options={{ title: '宠物知识库' }}
      />
      <Stack.Screen
        name="KnowledgeDetail"
        component={KnowledgeDetailScreen}
        options={{ title: '知识详情' }}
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
      <Stack.Screen
        name="MedicalRecordDetail"
        component={MedicalRecordDetailScreen}
        options={{ title: 'Детали медицинской записи' }}
      />
      <Stack.Screen
        name="AddMedicalRecord"
        component={AddMedicalRecordScreen}
        options={{ title: 'Добавить медицинскую запись' }}
      />
      <Stack.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{ title: 'Календарь' }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
