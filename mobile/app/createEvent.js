import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { JWT_TOKEN_KEY } from './constants';
import axios from 'axios';



const CreateEvent = ({navigation}) => {
  const [eventName, setEventName] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventDuration, setEventDuration] = useState('');
  const [eventDate, setEventDate] = useState(new Date());
  const [eventTime, setEventTime] = useState(new Date());
  const [eventDescription, setEventDescription] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false); // To handle loading state


  const onDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || eventDate;
    setShowDatePicker(false);
    setEventDate(currentDate);
  };

  const onTimeChange = (event, selectedTime) => {
    const currentTime = selectedTime || eventTime;
    setShowTimePicker(false);
    setEventTime(currentTime);
  };

  const getToken = async () => {
    try {
    //   const token = await AsyncStorage.getItem('userToken'); // Adjust the key as per your storage
      const token = await AsyncStorage.getItem(JWT_TOKEN_KEY);
      console.log('Retrieved Token:', token);
      return token;
    } catch (error) {
      console.error('Error retrieving token:', error);
      return null;
    }
  };

  const handleSubmit = async () => {
    // Basic form validation
    if (
      !eventName.trim() ||
      !eventLocation.trim() ||
      !eventDescription.trim()||
      !eventDuration.trim()
    ) {
      Alert.alert('Validation Error', 'Please fill all the fields.');
      return;
    }

    // Combine date and time into a single Date object
    const combinedDateTime = new Date(
      eventDate.getFullYear(),
      eventDate.getMonth(),
      eventDate.getDate(),
      eventTime.getHours(),
      eventTime.getMinutes(),
      eventTime.getSeconds()
    );

    // Convert to ISO 8601 string
    const eventDateTimeISO = combinedDateTime.toISOString();

    // Prepare the payload
    const payload = {
      name: eventName,
      description: eventDescription,
      event_datetime: eventDateTimeISO,
      location: eventLocation,
      duration: eventDuration,
    };

    try {
      setIsSubmitting(true); // Start loading

      const token = await getToken();

      if (!token) {
        Alert.alert(
          'Authentication Error',
          'Unable to retrieve authentication token.'
        );
        setIsSubmitting(false);
        return;
      }

      // Make the POST request
      const response = await axios.post(
        'https://xalid-e35c939cdbe5.herokuapp.com/api/events',
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 201) {
        Alert.alert('Success', 'Event created successfully!');
        // Optionally, reset the form
        setEventName('');
        setEventLocation('');
        setEventDescription('');
        setEventDate(new Date());
        setEventTime(new Date());
        navigation.navigate("AdminHome");
      } else {
        Alert.alert(
          'Error',
          'Something went wrong. Please try again later.'
        );
      }
    } catch (error) {
      console.error('Error creating event:', error);
      // Handle specific error responses
      if (error.response) {
        // Server responded with a status other than 2xx
        Alert.alert(
          'Error',
          error.response.data.message || 'Failed to create event.'
        );
      } else if (error.request) {
        // Request was made but no response
        Alert.alert(
          'Network Error',
          'No response from server. Please check your internet connection.'
        );
      } else {
        // Something else happened
        Alert.alert('Error', 'An unexpected error occurred.');
      }
    } finally {
      setIsSubmitting(false); // End loading
    }
  };


  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
    <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
    >
    <View style={styles.innerContainer}>
      {/* <Text style={styles.label}>Event Name</Text> */}
      <TextInput
        style={styles.input}
        value={eventName}
        onChangeText={setEventName}
        placeholder="Enter event name"
        placeholderTextColor="#999"
        autoCapitalize="none"
      />

      {/* <Text style={styles.label}>Date of Event</Text> */}
      <View style={{flexDirection:'row', alignItems:'center', justifyContent:"space-between", marginTop:15}}>
        <TouchableOpacity title="Select Date" onPress={() => setShowDatePicker(true)} style={styles.dateTimeButton}>
            <Text style={styles.dateTimeButtonText}>Date</Text>
        </TouchableOpacity>
        <TouchableOpacity>
            {showDatePicker && (
                <DateTimePicker
                value={eventDate}
                mode="date"
                display="default"
                onChange={onDateChange}
            />
        )}
        </TouchableOpacity>
        <View style={styles.dateTimeDisplayHolder}>
            <Text style={{fontSize:14, fontWeight:'500'}}>{eventDate.toDateString()}</Text>
        </View>
      </View>
      

      {/* <Text style={styles.label}>Time of Event</Text> */}
        <View style={{flexDirection:'row', alignItems:'center', justifyContent:"space-between", marginTop:15}}>
            <TouchableOpacity title="Select Time" onPress={() => setShowTimePicker(true)} style={styles.dateTimeButton}>
                <Text style={styles.dateTimeButtonText}>Time</Text>
            </TouchableOpacity>
        <TouchableOpacity>
            {showTimePicker && (
                <DateTimePicker
                value={eventTime}
                mode="time"
                display="default"
                onChange={onTimeChange}
            />
            )}
        </TouchableOpacity>
        <View style={styles.dateTimeDisplayHolder}>
            <Text style={{fontSize:14, fontWeight:'500'}}>{eventTime.toLocaleTimeString()}</Text>
        </View>
        </View>

      {/* <Text style={styles.label}>Event Description</Text> */}
      <TextInput
        style={[styles.input, {marginTop:15}]}
        value={eventDuration}
        onChangeText={setEventDuration}
        placeholder="Enter event duration in minutes"
        placeholderTextColor="#999"
        autoCapitalize="none"
        keyboardType="numeric"
      />

      <TextInput
        style={[styles.input, {marginTop:15}]}
        value={eventLocation}
        onChangeText={setEventLocation}
        placeholder="Enter event location"
        placeholderTextColor="#999"
        autoCapitalize="none"
      />

      <TextInput
        style={[styles.input, styles.textArea]}
        value={eventDescription}
        onChangeText={setEventDescription}
        placeholder="What is the event about?"
        placeholderTextColor="#999"
        multiline={true}
        numberOfLines={4}
      />

      <TouchableOpacity title="Create Event" onPress={handleSubmit} style={styles.button}>
        <Text style={styles.buttonText}>Create Event</Text>
      </TouchableOpacity>
    </View>
    </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  innerContainer: {
    flexGrow: 1,
    justifyContent: 'center', // Centers content vertically
    padding: 20,
    backgroundColor: '#fff',
  },
  label: {
    fontSize: 16,
    marginBottom: 5,
  },
  input: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    color: '#000', // Ensure text is visible
  },
  textArea: {
    height: 100,
    borderColor: '#ccc',
    marginTop:15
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
  dateTimeButton:{
    backgroundColor: '#202E4A',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    height: 40, // Ensure consistent button height
    padding:20
  },
  dateTimeButtonText:{
    color: '#fff',
    fontWeight: '500',
    fontSize: 14,
  },
  dateTimeDisplayHolder:{
    backgroundColor:'rgba(128,128,128,0.2)',
    padding:12,
    borderRadius:5
  }
});

export default CreateEvent;



