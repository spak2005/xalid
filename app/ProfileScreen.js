// src/screens/ProfileScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

// interface DecodedToken {
//   id: string;   // User ID from JWT
//   role: string; // User role ('admin' or 'student')
//   exp: number;
//   iat: number;
// }

// interface User {
//   id: string;
//   name: string;
//   email: string;
//   role: string;
//   // Add other fields as necessary
// }

const ProfileScreen = ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getUserInfo = async () => {
      try {
        const token = await AsyncStorage.getItem('@jwt_token');
        if (token) {
          const decoded = jwtDecode(token);
          
          // Check if token is expired
          const currentTime = Date.now() / 1000; // in seconds
          if (decoded.exp < currentTime) {
            // Token has expired
            await AsyncStorage.removeItem('@jwt_token');
            Alert.alert('Session Expired', 'Please log in again.');
            navigation.replace('LoginScreen');
            return;
          }

          // Fetch user details from backend
          const response = await axios.get('https://xalid-e35c939cdbe5.herokuapp.com/api/user/profile', {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (response.status === 200) {
            setUser(response.data.user);
          } else {
            Alert.alert('Error', 'Failed to fetch user data.');
            navigation.replace('LoginScreen');
          }
        } else {
          // Token not found, redirect to Login
          navigation.replace('LoginScreen');
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        Alert.alert('Error', 'Failed to fetch user data.');
        navigation.replace('LoginScreen');
      } finally {
        setLoading(false);
      }
    };


    getUserInfo();
  }, [navigation]);

  const handleSignOut = async () => {
    try {
      await AsyncStorage.removeItem('@jwt_token');
      Alert.alert('Signed Out', 'You have been signed out successfully.');
      navigation.replace('LoginScreen');
    } catch (error) {
      console.error('Error signing out:', error);
      Alert.alert('Error', 'Failed to sign out. Please try again.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#202E4A" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      {user ? (
        <View style={styles.infoContainer}>
          <Text style={styles.label}>Name:</Text>
          <Text style={styles.value}>{user.name}</Text>

          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{user.email}</Text>

          <Text style={styles.label}>Role:</Text>
          <Text style={styles.value}>{user.role}</Text>

          {/* Sign Out Button */}
          <TouchableOpacity style={styles.button} onPress={handleSignOut}>
            <Text style={styles.buttonText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={styles.errorText}>User data not found.</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 50,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  infoContainer: {
    marginTop: 20,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 10,
  },
  value: {
    fontSize: 16,
    marginTop: 5,
  },
  button: {
    backgroundColor: '#202E4A',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 30,
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default ProfileScreen;
