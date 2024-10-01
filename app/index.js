import { StyleSheet, SafeAreaView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { AuthNavigator } from './authNavigator';
import Toast from 'react-native-toast-message';

const Index = () => {
  return (
    <SafeAreaView style={styles.container}>
        <AuthNavigator />
        <Toast />
    </SafeAreaView>
  );
};

export default Index;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    //justifyContent: 'center',
  },
});
