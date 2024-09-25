import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  StyleSheet, 
  ActivityIndicator 
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import { JWT_TOKEN_KEY } from './constants';

const LoginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Email is required'),
  password: Yup.string().min(6, 'Password is too short').required('Password is required'),
});

const LoginScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(false); // Manage loading state

  // Function to verify token
  const verifyToken = async () => {
    try {
      const token = await AsyncStorage.getItem('@jwt_token');
      if (token !== null) {
        const decoded = jwtDecode(token);
        const currentTime = Date.now() / 1000; // in seconds
        if (decoded.exp > currentTime) {
          // Token is valid, navigate to HomeScreen
          
          if(decoded.role == 'admin'){
            navigation.replace('AdminHome');
          }
          else if (decoded.role == 'student'){
            console.log(decoded.role)
            navigation.replace('CameraScreen');
          }
          else{
            Alert.alert("Error", "Unknown user role.");
          }
          
        } else {
          // Token expired, remove it
          await AsyncStorage.removeItem('@jwt_token');
          console.log('Token expired');
        }
      }
    } catch (e) {
      console.error('Failed to verify the token', e);
    }
  };

  useEffect(() => {
    verifyToken();
  }, []);

  const handleLogin = async (values) => {
    setLoading(true); // Start loading indicator
    try {
      const response = await axios.post(
        'https://xalid-e35c939cdbe5.herokuapp.com/api/auth/login', 
        values, 
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
  
      if (response.status === 200) {
        const { token } = response.data;
        // Store token securely
        await AsyncStorage.setItem(JWT_TOKEN_KEY, token);
  
        // Decode the token to get user role
        const decoded = jwtDecode(token);
  
        // Navigate based on user role
        if (decoded.role === 'admin') {
          navigation.replace('AdminHome');
        } else if (decoded.role === 'student') {
          navigation.replace('CameraScreen');
        } else {
          Alert.alert('Error', 'Unknown user role.');
        }
      } else {
        Alert.alert('Error', 'Something went wrong. Please try again.');
      }
    } catch (error) {
      console.error('Login Error:', error);
      if (error.response && error.response.data && error.response.data.error) {
        Alert.alert('Login Failed', error.response.data.error);
      } else {
        Alert.alert('Login Failed', 'An unexpected error occurred.');
      }
    } finally {
      setLoading(false); // Stop loading indicator
    }
  };
  

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Xalid</Text>
      <Formik
        initialValues={{ email: '', password: '' }}
        validationSchema={LoginSchema}
        onSubmit={handleLogin}
      >
        {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
          <View style={styles.formContainer}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#999"
              onChangeText={handleChange('email')}
              onBlur={handleBlur('email')}
              value={values.email}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {errors.email && touched.email ? (
              <Text style={styles.errorText}>{errors.email}</Text>
            ) : null}

            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#999"
              secureTextEntry
              onChangeText={handleChange('password')}
              onBlur={handleBlur('password')}
              value={values.password}
            />
            {errors.password && touched.password ? (
              <Text style={styles.errorText}>{errors.password}</Text>
            ) : null}

            <TouchableOpacity 
              style={styles.button} 
              onPress={handleSubmit}
              disabled={loading} // Disable button while loading
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Login</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text>Don't have an account?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('SignUpStep1')}>
                <Text style={styles.signUpText}>Sign Up</Text>
              </TouchableOpacity>
            </View>

          </View>
        )}
      </Formik>
    </View>
  );
};

// Updated styles for better layout
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#fff',
  },
  formContainer: {
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 12,
    color: '#000', // Ensure text is visible
  },
  button: {
    backgroundColor: '#202E4A',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
    height: 50, // Ensure consistent button height
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
  errorText: {
    fontSize: 12,
    color: 'red',
    marginBottom: 10,
  },
  footer: {
    alignItems: 'center',
    marginTop: 10,
    flexDirection: "row",
    justifyContent: 'space-between',
  },
  signUpText: {
    color: 'red',
    fontWeight: 'bold',
    fontSize: 17,
  },
});

export default LoginScreen;


