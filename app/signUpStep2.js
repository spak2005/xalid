// src/screens/SignUpStep2.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import RNPickerSelect from 'react-native-picker-select';
import axios from 'axios';

const SignUpStep2 = ({ route, navigation }) => {
  const [schoolId, setSchoolId] = useState('');
  const [classification, setClassification] = useState('');
  const [role, setRole] = useState('student'); // Default role to 'student'
  const [loading, setLoading] = useState(false);

  // Get the data passed from Step 1
  const { userInfo } = route.params;

  const handleSignUp = async () => {
    if (!schoolId || !classification) {
      Alert.alert('Error', 'Please fill out all fields.');
      return;
    }
  
    const finalUserInfo = {
      name: `${userInfo.firstName} ${userInfo.lastName}`,
      email: userInfo.email,
      password: userInfo.password,
      role, // student or admin
      schoolId,
      classification,
    };
  
    setLoading(true);
  
    try {
      const response = await axios.post(
        'https://xalid-e35c939cdbe5.herokuapp.com/api/auth/register',
        finalUserInfo, 
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
  
      if (response.status === 201) {
        Alert.alert('Success', 'Registration successful! You can now log in.');
        navigation.navigate('LoginScreen');
      } else {
        Alert.alert('Error', 'Something went wrong. Please try again.');
      }
    } catch (error) {
      console.error('Registration Error:', error);
      Alert.alert('Registration Failed', error.response?.data?.error || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };
  

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join Xalid</Text>

      <TextInput
        style={styles.input}
        placeholder="School ID"
        placeholderTextColor="#999"
        onChangeText={setSchoolId}
        value={schoolId}
        keyboardType="numeric"
      />

      <RNPickerSelect
        onValueChange={setClassification}
        items={[
          { label: 'Freshman', value: 'freshman' },
          { label: 'Sophomore', value: 'sophomore' },
          { label: 'Junior', value: 'junior' },
          { label: 'Senior', value: 'senior' },
          { label: 'Graduate Student', value: 'grad' },
          { label: 'Staff', value: 'staff' },
        ]}
        placeholder={{ label: 'Select your classification', value: null }}
        style={pickerSelectStyles}
      />

      <RNPickerSelect
        onValueChange={setRole}
        items={[
          { label: 'Student', value: 'student' },
          { label: 'Admin', value: 'admin' },
        ]}
        placeholder={{ label: 'Select your role', value: 'student' }}
        value={role}
        style={pickerSelectStyles}
      />

      <TouchableOpacity style={styles.button} onPress={handleSignUp} disabled={loading}>
        <Text style={styles.buttonText}>Sign Up</Text>
      </TouchableOpacity>
    </View>
  );
};

const pickerSelectStyles = StyleSheet.create({
  inputIOS: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  inputAndroid: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#fff',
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
  },
  button: {
    backgroundColor: '#202E4A',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
});

export default SignUpStep2;
