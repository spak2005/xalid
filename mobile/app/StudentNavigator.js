// src/navigation/StudentNavigator.js
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CameraScreen from './CameraScreen';
import ProfileScreen from './ProfileScreen';


export function StudentNavigator() {
  const Stack = createNativeStackNavigator();

  return (
    <Stack.Navigator initialRouteName='CameraScreen' screenOptions={{ headerShown: false }}>
      <Stack.Screen name='CameraScreen' component={CameraScreen} />
      <Stack.Screen name='ProfileScreen' component={ProfileScreen} />
    </Stack.Navigator>
  );
}
