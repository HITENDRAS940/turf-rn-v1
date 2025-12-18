import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import ServiceListScreen from '../screens/user/ServiceListScreen';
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
      name="ServiceList" 
      component={ServiceListScreen} 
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
        name="Services" 
        component={ServiceStack} 
        options={({ route }) => ({
          tabBarStyle: ((route) => {
            const routeName = getFocusedRouteNameFromRoute(route) ?? 'ServiceList';
            if (routeName === 'ServiceList') {
              return undefined;
            }
            return { display: 'none' };
          })(route),
        })}
      />
      <Tab.Screen name="Bookings" component={MyBookingsScreen} />
      <Tab.Screen 
        name="Profile" 
        component={ProfileStack}
        options={({ route }) => ({
          tabBarStyle: ((route) => {
            const routeName = getFocusedRouteNameFromRoute(route) ?? 'ProfileMain';
            if (routeName === 'ProfileMain') {
              return undefined;
            }
            return { display: 'none' };
          })(route),
        })}
      />
    </Tab.Navigator>
  );
};

export default UserNavigator;
