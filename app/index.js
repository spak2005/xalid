import { StyleSheet, SafeAreaView } from 'react-native';
import React from 'react';
import RootNavigator from './RootNavigator';
import { AuthProvider } from './AuthContext';
import Toast from 'react-native-toast-message';

const Index = () => {
  return (
    <AuthProvider>
      <SafeAreaView style={styles.container}>
        <RootNavigator />
        <Toast />
      </SafeAreaView>
    </AuthProvider>
  );
};

export default Index;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    //justifyContent: 'center',
  },
});
