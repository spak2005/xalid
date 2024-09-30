// src/screens/ProfileScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import { FontAwesome } from '@expo/vector-icons';

const ProfileScreen = ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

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

  const handleDeleteAccount = () => {
    Alert.alert(
      'Confirm Deletion',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        { text: 'Delete', onPress: () => performDeleteAccount() },
      ],
      { cancelable: false }
    );
  };

  const performDeleteAccount = async () => {
    try {
      setDeleting(true); // Start deletion loading
      const token = await AsyncStorage.getItem('@jwt_token');
      if (!token) {
        Alert.alert('Error', 'Authentication token not found.');
        return;
      }

      const response = await axios.delete('https://xalid-e35c939cdbe5.herokuapp.com/api/auth/delete', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 200) {
        Alert.alert('Account Deleted', 'Your account has been deleted successfully.');
        await AsyncStorage.removeItem('@jwt_token');
        navigation.replace('LoginScreen');
      } else {
        Alert.alert('Error', response.data.error || 'Failed to delete account.');
      }
      navigation.replace('LoginScreen');
    } catch (error) {
      console.error('Delete Account Error:', error);
      if (axios.isAxiosError(error)) {
        if (error.response && error.response.data && error.response.data.error) {
          Alert.alert('Error', error.response.data.error);
        } else {
          Alert.alert('Error', 'Failed to delete account.');
        }
      } else {
        Alert.alert('Error', 'An unexpected error occurred.');
      }
    } finally {
      setDeleting(false); // Stop deletion loading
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
      {/* Profile Icon */}
      <View style={styles.profileIconContainer}>
        <FontAwesome name="user-circle-o" size={120} color="#202E4A" />
      </View>

      {/* User Information */}
      {user ? (
        <View style={styles.infoContainer}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>

          <View style={styles.roleContainer}>
            <FontAwesome name="user" size={20} color="#202E4A" />
            <Text style={styles.roleText}>{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</Text>
          </View>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
            <FontAwesome name="sign-out" size={20} color="#fff" style={styles.logoutIcon} />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>

          {/* Delete Account Button */}
          <TouchableOpacity onPress={handleDeleteAccount}>
            {deleting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <FontAwesome name="trash" size={20} color="#fff" style={styles.deleteIcon} />
                <Text style={styles.deleteText}>Delete Account</Text>
              </>
            )}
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
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 50, // Adjust as needed
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIconContainer: {
    marginBottom: 30,
  },
  infoContainer: {
    width: '100%',
    alignItems: 'center',
  },
  name: {
    fontSize: 28,
    fontWeight: '700',
    color: '#202E4A',
    marginBottom: 5,
  },
  email: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  roleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  roleText: {
    fontSize: 20,
    color: '#202E4A',
    marginLeft: 10,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    backgroundColor: '#202E4A',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20, // Space between logout and delete buttons
  },
  logoutIcon: {
    marginRight: 10,
  },
  logoutText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
  },
  deleteButton: {
    flexDirection: 'row',
    backgroundColor: '#FF4136', // Red color for delete
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteIcon: {
    marginRight: 10,
  },
  deleteText: {
    color: 'red',
    fontWeight: 'bold',
    fontSize: 17,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
});
export default ProfileScreen;