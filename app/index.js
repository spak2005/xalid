import { StyleSheet, SafeAreaView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { AuthNavigator } from './authNavigator';

const Index = () => {
  return (
    <SafeAreaView style={styles.container}>
      {/* <NavigationContainer>
        <AuthNavigator />
      </NavigationContainer> */}
       <AuthNavigator />
    </SafeAreaView>
  );
}

export default Index;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
});
