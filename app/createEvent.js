import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

const CreateEvent = () => {
  const [eventName, setEventName] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [eventDate, setEventDate] = useState(new Date());
  const [eventTime, setEventTime] = useState(new Date());
  const [eventDescription, setEventDescription] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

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

  const handleSubmit = () => {
    // Handle form submission
    console.log({
      eventName,
      eventDate,
      eventTime,
      eventLocation,
      eventDescription
    });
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
