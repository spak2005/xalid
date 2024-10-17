// src/navigation/RootNavigator.js
import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthContext } from './AuthContext';
import { AuthNavigator } from './authNavigator';
import { AdminNavigator } from './AdminNavigator';
import { StudentNavigator } from './StudentNavigator';
import { ActivityIndicator, View, StyleSheet } from 'react-native';
import Toast from 'react-native-toast-message';

const RootNavigator = () => {
  const { authState } = useContext(AuthContext);

  if (authState.isLoading) {
    // Show a loading indicator while verifying the token
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#202E4A" />
      </View>
    );
  }

  return (
    <NavigationContainer independent={true}>
      {authState.isLoggedIn ? (
        authState.userRole === 'admin' ? (
          <AdminNavigator />
        ) : (
          <StudentNavigator />
        )
      ) : (
        <AuthNavigator />
      )}
      <Toast />
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex:1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export default RootNavigator;
