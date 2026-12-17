// AdminNavigator.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import UpdateEventScreen from './UpdateEventScreen';
import AdminHome from "./adminHome";
import CreateEvent from "./createEvent";
import Attendance from "./attendance"
import ProfileScreen from './ProfileScreen';
import QrCodeDisplay from "./qrCodeDisplay";


export function AdminNavigator() {
  const Stack = createNativeStackNavigator();

  return (
    <Stack.Navigator initialRouteName='AdminHome' screenOptions={{ headerShown: false }}>
      <Stack.Screen name='AdminHome' component={AdminHome} />
      <Stack.Screen name='CreateEvent' component={CreateEvent} />
      <Stack.Screen name='UpdateEventScreen' component={UpdateEventScreen} />
      <Stack.Screen name='Attendance' component={Attendance} />
      <Stack.Screen name='ProfileScreen' component={ProfileScreen} />
      <Stack.Screen name='QrCodeDisplay' component={QrCodeDisplay} />
    </Stack.Navigator>
  );
}
