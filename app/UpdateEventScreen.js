// src/screens/UpdateEventScreen.js
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { LinearGradient } from 'expo-linear-gradient';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Colors, Fonts, FontSizes } from './Theme';

const UpdateEventScreen = ({ navigation, route }) => {
  const { eventId } = route.params;
  const [eventData, setEventData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [eventDatetime, setEventDatetime] = useState('');
  const [duration, setDuration] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        const token = await AsyncStorage.getItem('@jwt_token');
        if (!token) {
          Toast.show({
            type: 'error',
            text1: 'Authentication Error',
            text2: 'You must be logged in as admin to update events.',
            position: 'top',
            visibilityTime: 3000,
          });
          navigation.goBack();
          return;
        }

        const response = await axios.get(
          `https://xalid-e35c939cdbe5.herokuapp.com/api/events/${eventId}`,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log('API Response:', response.data); // Ensure response.data contains the event object

        if (response.status === 200) {
          setEventData(response.data); // Directly set the event data
          setName(response.data.name || '');
          setDescription(response.data.description || '');
          setEventDatetime(response.data.event_datetime || '');
          setDuration(response.data.duration ? String(response.data.duration) : '');
          setLocation(response.data.location || '');
        } else {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Failed to fetch event data.',
            position: 'top',
            visibilityTime: 3000,
          });
          navigation.goBack();
        }
      } catch (error) {
        console.error('Fetch Event Error:', error);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'An unexpected error occurred while fetching event data.',
          position: 'top',
          visibilityTime: 3000,
        });
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    };

    fetchEventData();
  }, [eventId, navigation]);

  const handleUpdate = async () => {
    if (
      name.trim() === '' &&
      description.trim() === '' &&
      eventDatetime.trim() === '' &&
      duration.trim() === '' &&
      location.trim() === ''
    ) {
      Toast.show({
        type: 'warning',
        text1: 'No Changes',
        text2: 'Please enter at least one field to update.',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    setUpdating(true);
    try {
      const token = await AsyncStorage.getItem('@jwt_token');
      if (!token) {
        Toast.show({
          type: 'error',
          text1: 'Authentication Error',
          text2: 'You must be logged in as admin to update events.',
          position: 'top',
          visibilityTime: 3000,
        });
        setUpdating(false);
        return;
      }

      const updateFields = {};
      if (name.trim() !== '') updateFields.name = name;
      if (description.trim() !== '') updateFields.description = description;
      if (eventDatetime.trim() !== '') updateFields.event_datetime = eventDatetime;
      if (duration.trim() !== '') updateFields.duration = parseInt(duration);
      if (location.trim() !== '') updateFields.location = location;

      const response = await axios.put(
        `https://xalid-e35c939cdbe5.herokuapp.com/api/events/${eventId}`,
        updateFields,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Event updated successfully.',
          position: 'top',
          visibilityTime: 3000,
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.data.error || 'Failed to update event.',
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('Update Event Error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An unexpected error occurred while updating the event.',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading event data...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header Section */}
      <LinearGradient
        colors={[Colors.secondary, Colors.primary]}
        style={styles.header}
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backIcon}>
          <AntDesign name="arrowleft" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerText}>Update Event</Text>
      </LinearGradient>

      {/* Form Section */}
      <View style={styles.formContainer}>
        <Text style={styles.label}>Event Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter event name"
          value={name}
          onChangeText={setName}
          placeholderTextColor="#888"
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Enter event description"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          placeholderTextColor="#888"
        />

        <Text style={styles.label}>Event Date & Time</Text>
        <TextInput
          style={styles.input}
          placeholder="YYYY-MM-DDTHH:MM:SSZ"
          value={eventDatetime}
          onChangeText={setEventDatetime}
          placeholderTextColor="#888"
        />

        <Text style={styles.label}>Duration (in minutes)</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter duration"
          value={duration}
          onChangeText={setDuration}
          keyboardType="numeric"
          placeholderTextColor="#888"
        />

        <Text style={styles.label}>Location</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter location"
          value={location}
          onChangeText={setLocation}
          placeholderTextColor="#888"
        />

        {updating ? (
          <ActivityIndicator size="large" color={Colors.secondary} style={{ marginTop: 20 }} />
        ) : (
          <TouchableOpacity style={styles.updateButton} onPress={handleUpdate}>
            <Text style={styles.updateButtonText}>Update Event</Text>
          </TouchableOpacity>
        )}
      </View>

      <Toast />
    </ScrollView>
  );
};

export default UpdateEventScreen;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 10,
    fontSize: FontSizes.medium,
    color: Colors.darkGray,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 25,
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  backIcon: {
    marginRight: 15,
  },
  headerText: {
    fontSize: FontSizes.xlarge,
    fontWeight: 'bold',
    color: Colors.white,
  },
  formContainer: {
    padding: 25,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginTop: -30, // Overlapping the header
    shadowColor: Colors.darkGray,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  label: {
    fontSize: FontSizes.medium,
    color: Colors.darkGray,
    marginBottom: 6,
    marginTop: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.lightGray,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 15,
    fontSize: FontSizes.medium,
    backgroundColor: '#f9f9f9',
    color: Colors.darkGray,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  updateButton: {
    backgroundColor: Colors.secondary,
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25,
    shadowColor: Colors.secondary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 5,
  },
  updateButtonText: {
    color: Colors.white,
    fontSize: FontSizes.large,
    fontWeight: '600',
  },
});
