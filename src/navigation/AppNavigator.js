/**
 * Navigation entre les écrans de chat.
 * Stack avec 2 écrans : Liste des discussions → Fenêtre de chat
 */
import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ChatListScreen from '../screens/ChatListScreen';
import ChatScreen from '../screens/ChatScreen';
import { useAuth } from '../context/AuthContext';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { currentUser, switchUser } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#FF6B35' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}>
        <Stack.Screen
          name="ChatList"
          component={ChatListScreen}
          options={{
            title: `Messages (${currentUser.name})`,
            // Bouton pour basculer rapidement entre acheteur/vendeur pendant les tests
            headerRight: () => (
              <TouchableOpacity onPress={switchUser}>
                <Text style={{ color: '#fff', fontSize: 12 }}>🔄 Switch</Text>
              </TouchableOpacity>
            ),
          }}
        />
        <Stack.Screen name="Chat" component={ChatScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
