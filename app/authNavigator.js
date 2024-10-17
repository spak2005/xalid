import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import LoginScreen from './loginScreen';
import SignUpStep1 from './signUpStep1';
import SignUpStep2 from './signUpStep2';
// import CameraScreen from './CameraScreen';
// import UpdateEventScreen from './UpdateEventScreen';
// import AdminHome from "./adminHome";
// import CreateEvent from "./createEvent";
// import Attendance from "./attendance"
// import ProfileScreen from './ProfileScreen';
// import QrCodeDisplay from "./qrCodeDisplay"

export function AuthNavigator() {
  const Stack = createNativeStackNavigator();

  return (
    <Stack.Navigator initialRouteName='LoginScreen' screenOptions={{ headerShown: false }}>
      <Stack.Screen name='LoginScreen' component={LoginScreen} />
      <Stack.Screen name='SignUpStep1' component={SignUpStep1} />
      <Stack.Screen name='SignUpStep2' component={SignUpStep2} />

    </Stack.Navigator>
  );
}
