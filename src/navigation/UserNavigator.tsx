import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/user/HomeScreen';
import AllServicesScreen from '../screens/user/AllServicesScreen';
import ServiceDetailScreen from '../screens/user/ServiceDetailScreen';
import MyBookingsScreen from '../screens/user/MyBookingsScreen';
import ProfileScreen from '../screens/user/ProfileScreen';
import PaymentSelectionScreen from '../screens/user/PaymentSelectionScreen';

import { useTheme } from '../contexts/ThemeContext';
import CustomTabBar from '../components/shared/CustomTabBar';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const ProfileStack = () => {
  const { theme } = useTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        animation: 'slide_from_right',
        animationDuration: 200,
      }}
    >
      <Stack.Screen 
        name="ProfileMain" 
        component={ProfileScreen} 
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

const ServiceStack = () => (
  <Stack.Navigator
    screenOptions={{
      animation: 'slide_from_right',
      animationDuration: 200,
    }}
  >
    <Stack.Screen 
      name="Home" 
      component={HomeScreen} 
      options={{ headerShown: false }}
    />
    <Stack.Screen 
      name="AllServices" 
      component={AllServicesScreen} 
      options={{ headerShown: false }}
    />
    <Stack.Screen 
      name="ServiceDetail" 
      component={ServiceDetailScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen 
      name="PaymentSelection" 
      component={PaymentSelectionScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="CategoryServices"
      component={require('../screens/user/CategoryServicesScreen').default}
      options={{ headerShown: false }}
    />
  </Stack.Navigator>
);

const UserNavigator = () => {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={ServiceStack} 
        options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? 'Home';
          const isTabBarVisible = routeName === 'Home';
          
          return {
            title: 'Home',
            tabBarIcon: ({ color, size }) => (
               <Ionicons name="home" color={color} size={size} />
            ),
            tabBarStyle: isTabBarVisible ? undefined : { display: 'none' },
          };
        }}
      />
      <Tab.Screen name="Bookings" component={MyBookingsScreen} />
      <Tab.Screen 
        name="Profile" 
        component={ProfileStack}
        options={({ route }) => {
          const routeIndex = (route as any).state?.index ?? 0;
          const isTabBarVisible = routeIndex === 0;
          return {
            tabBarStyle: isTabBarVisible ? undefined : { display: 'none' },
          };
        }}
      />
    </Tab.Navigator>
  );
};

export default UserNavigator;
