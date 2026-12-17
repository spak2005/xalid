// AuthContext.js
import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {jwtDecode} from 'jwt-decode';
import axios from 'axios';
import { JWT_TOKEN_KEY } from './constants'; // Ensure this constant is defined appropriately

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    isLoading: true,    // Indicates if the auth state is being loaded
    isLoggedIn: false,  // Indicates if the user is logged in
    userRole: null,     // Stores the user's role ('admin' or 'student')
    userData: null,     // Stores additional user data if needed
  });

  // Function to verify and decode the stored token
  const verifyToken = async () => {
    try {
      const token = await AsyncStorage.getItem(JWT_TOKEN_KEY);
      if (token !== null) {
        const decoded = jwtDecode(token);
        const currentTime = Date.now() / 1000; // Current time in seconds

        if (decoded.exp > currentTime) {
          // Token is valid, fetch user data if necessary
          // Example: Fetch user profile from backend
          const response = await axios.get('https://xalid-e35c939cdbe5.herokuapp.com/api/user/profile', {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (response.status === 200) {
            setAuthState({
              isLoading: false,
              isLoggedIn: true,
              userRole: decoded.role,
              userData: response.data.user, // Assuming the user data is in response.data.user
            });
          } else {
            // If fetching user data fails, treat as not logged in
            await AsyncStorage.removeItem(JWT_TOKEN_KEY);
            setAuthState({
              isLoading: false,
              isLoggedIn: false,
              userRole: null,
              userData: null,
            });
          }
        } else {
          // Token has expired
          await AsyncStorage.removeItem(JWT_TOKEN_KEY);
          setAuthState({
            isLoading: false,
            isLoggedIn: false,
            userRole: null,
            userData: null,
          });
        }
      } else {
        // No token found
        setAuthState({
          isLoading: false,
          isLoggedIn: false,
          userRole: null,
          userData: null,
        });
      }
    } catch (e) {
      console.error('Failed to verify the token', e);
      setAuthState({
        isLoading: false,
        isLoggedIn: false,
        userRole: null,
        userData: null,
      });
    }
  };

  useEffect(() => {
    verifyToken();
  }, []);

  // Function to handle sign-in
  const signIn = async (token) => {
    try {
      await AsyncStorage.setItem(JWT_TOKEN_KEY, token);
      const decoded = jwtDecode(token);
      // Fetch user data if necessary
      const response = await axios.get('https://xalid-e35c939cdbe5.herokuapp.com/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.status === 200) {
        setAuthState({
          isLoading: false,
          isLoggedIn: true,
          userRole: decoded.role,
          userData: response.data.user,
        });
      } else {
        // If fetching user data fails, treat as not logged in
        await AsyncStorage.removeItem(JWT_TOKEN_KEY);
        setAuthState({
          isLoading: false,
          isLoggedIn: false,
          userRole: null,
          userData: null,
        });
      }
    } catch (e) {
      console.error('Failed to sign in', e);
      setAuthState({
        isLoading: false,
        isLoggedIn: false,
        userRole: null,
        userData: null,
      });
    }
  };

  // Function to handle sign-out
  const signOut = async () => {
    try {
      await AsyncStorage.removeItem(JWT_TOKEN_KEY);
      setAuthState({
        isLoading: false,
        isLoggedIn: false,
        userRole: null,
        userData: null,
      });
    } catch (e) {
      console.error('Failed to sign out', e);
    }
  };

  return (
    <AuthContext.Provider value={{ authState, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
