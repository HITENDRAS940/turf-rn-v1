import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ManagerDashboardScreen from '../screens/manager/ManagerDashboardScreen';
import ManageAdminsScreen from '../screens/manager/ManageAdminsScreen';
import CreateAdminScreen from '../screens/manager/CreateAdminScreen';
import ManagerServiceListScreen from '../screens/manager/ManagerServiceListScreen';
import AdminDetailScreen from '../screens/manager/AdminDetailScreen';
import AdminServicesScreen from '../screens/manager/AdminServicesScreen';
import ManagerServiceDetailScreen from '../screens/manager/ManagerServiceDetailScreen';

const Stack = createNativeStackNavigator();

const ManagerNavigator = () => {
  return (
    <Stack.Navigator 
      screenOptions={{ 
        headerShown: false,
        animation: 'slide_from_right',
        animationDuration: 200,
      }}
    >
      <Stack.Screen name="ManagerDashboard" component={ManagerDashboardScreen} />
      <Stack.Screen name="ManageAdmins" component={ManageAdminsScreen} />
      <Stack.Screen name="CreateAdmin" component={CreateAdminScreen} />
      <Stack.Screen name="AdminDetail" component={AdminDetailScreen} />
      <Stack.Screen name="AdminServices" component={AdminServicesScreen} />
      <Stack.Screen name="ManagerServiceDetail" component={ManagerServiceDetailScreen} />
      <Stack.Screen name="ManagerServiceList" component={ManagerServiceListScreen} />
    </Stack.Navigator>
  );
};

export default ManagerNavigator;
