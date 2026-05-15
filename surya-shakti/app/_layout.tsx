import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../constants/theme';

import DashboardScreen  from './(tabs)/index';
import LogScreen        from './(tabs)/log';
import ReportScreen     from './(tabs)/report';
import SuggestionsScreen from './(tabs)/suggestions';
import ChatScreen       from './(tabs)/chat';

const Tab = createBottomTabNavigator();

type TabName = 'Dashboard' | 'Log' | 'Report' | 'Tips' | 'Chat';
const ICONS: Record<TabName, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  Dashboard: { active: 'sunny',                inactive: 'sunny-outline' },
  Log:        { active: 'create',              inactive: 'create-outline' },
  Report:     { active: 'bar-chart',           inactive: 'bar-chart-outline' },
  Tips:       { active: 'bulb',                inactive: 'bulb-outline' },
  Chat:       { active: 'chatbubble-ellipses', inactive: 'chatbubble-ellipses-outline' },
};

function TabNavigator() {
  const insets = useSafeAreaInsets();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const name = route.name as TabName;
        return {
          headerShown: false,
          tabBarStyle: {
            backgroundColor: Colors.bgCard,
            borderTopColor: Colors.border,
            borderTopWidth: 1,
            height: 68 + insets.bottom,
            paddingBottom: 10 + insets.bottom,
            paddingTop: 8,
          },
          tabBarActiveTintColor:   Colors.yellow,
          tabBarInactiveTintColor: Colors.textLo,
          tabBarLabelStyle: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? ICONS[name].active : ICONS[name].inactive}
              size={22}
              color={color}
            />
          ),
        };
      }}
    >
      <Tab.Screen name="Dashboard"  component={DashboardScreen} />
      <Tab.Screen name="Log"        component={LogScreen} />
      <Tab.Screen name="Report"     component={ReportScreen} />
      <Tab.Screen name="Tips"       component={SuggestionsScreen} />
      <Tab.Screen name="Chat"       component={ChatScreen} />
    </Tab.Navigator>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" backgroundColor={Colors.bg} />
        <TabNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
