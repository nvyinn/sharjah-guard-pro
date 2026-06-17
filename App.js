import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { keepAwakeAsync } from 'expo-keep-awake';

import MapScreen from './src/screens/MapScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { Colors } from './src/constants/Colors';

const Tab = createBottomTabNavigator();

export default function App() {
  useEffect(() => {
    keepAwakeAsync(); // Keep screen on while navigating
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer
          theme={{
            dark: true,
            colors: {
              primary: Colors.accent,
              background: Colors.bg,
              card: Colors.surface,
              text: Colors.text,
              border: Colors.border,
              notification: Colors.danger,
            },
          }}
        >
          <StatusBar style="light" backgroundColor={Colors.bg} />
          <Tab.Navigator
            screenOptions={({ route }) => ({
              tabBarIcon: ({ focused, color, size }) => {
                const icons = {
                  Map: focused ? 'map' : 'map-outline',
                  Settings: focused ? 'settings' : 'settings-outline',
                };
                return <Ionicons name={icons[route.name]} size={size} color={color} />;
              },
              tabBarActiveTintColor: Colors.accent,
              tabBarInactiveTintColor: Colors.muted,
              tabBarStyle: {
                backgroundColor: Colors.surface,
                borderTopColor: Colors.border,
                borderTopWidth: 1,
                height: 60,
                paddingBottom: 8,
              },
              tabBarLabelStyle: {
                fontSize: 11,
                fontWeight: '700',
                letterSpacing: 0.5,
              },
              headerStyle: {
                backgroundColor: Colors.surface,
                borderBottomColor: Colors.border,
                borderBottomWidth: 1,
              },
              headerTintColor: Colors.text,
              headerTitleStyle: {
                fontWeight: '800',
                letterSpacing: 1,
              },
            })}
          >
            <Tab.Screen
              name="Map"
              component={MapScreen}
              options={{
                headerShown: false,
                title: 'Drive',
              }}
            />
            <Tab.Screen
              name="Settings"
              component={SettingsScreen}
              options={{
                title: 'Settings',
                headerTitle: 'SharjahGuard Pro',
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
