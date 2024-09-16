import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import RNPickerSelect from 'react-native-picker-select';

const SignUpStep2 = ({ route, navigation }) => {
  const [schoolId, setSchoolId] = useState('');
  const [classification, setClassification] = useState('');
  
  // Get the data passed from Step 1
  // const { userInfo } = route.params;

  const handleSignUp = () => {
    if (!schoolId || !classification) {
      Alert.alert('Error', 'Please fill out all fields.');
      return;
    }

    // Combine the data from both steps
    const finalUserInfo = {
      ...userInfo,
      schoolId,
      classification,
    };

    // Here you would handle the sign-up logic (e.g., API call)
    Alert.alert('Sign Up Success', `Welcome ${finalUserInfo.firstName} ${finalUserInfo.lastName}`);
    // You can navigate to the main app or another screen after successful sign up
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

      <TouchableOpacity style={styles.button} onPress={()=>{navigation.navigate("Camera")}}>
        <Text style={styles.buttonText}>Sign Up</Text>
      </TouchableOpacity>
    </View>
  );
};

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
  },
  buttonText: {
    textAlign: 'center',
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
  },
});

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

export default SignUpStep2;
