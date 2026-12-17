import React, { useState, useCallback } from 'react';
import { 
  StyleSheet, 
  Text, 
  TouchableOpacity, 
  View, 
  Button, 
  Image, 
  Alert, 
  ActivityIndicator 
} from 'react-native';         
import { useFocusEffect } from '@react-navigation/native';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import axios from 'axios';
import { FlashList } from '@shopify/flash-list';
import AsyncStorage from '@react-native-async-storage/async-storage';




const AdminHome = ({ navigation }) => {
    
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
      useCallback(() => {
          const fetchEvents = async () => {
              setLoading(true); // Start loading
              try {
                  const token = await AsyncStorage.getItem('@jwt_token');
                  if (!token) {
                      Alert.alert('Authentication Error', 'Unable to retrieve authentication token.');
                      return;
                  }

                  const response = await axios.get(
                      'https://xalid-e35c939cdbe5.herokuapp.com/api/events/user',
                      {
                          headers: {
                              'Content-Type': 'application/json',
                              Authorization: `Bearer ${token}`,
                          },
                      }
                  );

                  if (response.status === 200) {
                      setEvents(response.data.events);
                  } else {
                      Alert.alert('Error', 'Failed to fetch events.');
                  }
              } catch (error) {
                  console.error('Error fetching events:', error);
                  if (error.response) {
                      Alert.alert('Error', error.response.data.message || 'Failed to fetch events.');
                  } else if (error.request) {
                      Alert.alert('Network Error', 'No response from server. Please check your internet connection.');
                  } else {
                      Alert.alert('Error', 'An unexpected error occurred.');
                  }
              } finally {
                  setLoading(false); // Stop loading
              }
          };

          fetchEvents();
      }, [])
  );

  if (loading) {
      return (
          <View style={styles.container}>
              <ActivityIndicator size="large" color="#202E4A" />
              <Text>Loading events...</Text>
          </View>
      );
  }

  const calculateTimeDifference = (date1, date2) => {
    const diffMs = date2 - date1;
    const seconds = Math.floor(Math.abs(diffMs) / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    const years = Math.floor(months / 12);

    if (years > 0) return `${years}y`;
    if (months > 0) return `${months}m`;
    if (weeks > 0) return `${weeks}w`;
    if (days > 0) return `${days}d`;
    if (hours > 0) return `${hours}h`;
    if (minutes > 0) return `${minutes}m`;
    return `${seconds}s`;
  };

  const getEventStatus = (eventDate, eventEndTime) => {
    const now = new Date();
    if (now >= eventDate && now <= eventEndTime) {
      return 'Live';
    }
    if (now < eventDate) {
      return `${calculateTimeDifference(now, eventDate)} away`;
    }
    return `${calculateTimeDifference(eventEndTime, now)} ago`;
  };


  return (
      <View style={styles.container}>
          <View style={styles.header}>
              <View style={styles.greetingContainer}>
                  <Text style={styles.greetingText}>Hi There</Text>
                  <Image
                      source={require("../assets/images/wave.png")}
                      style={styles.waveImage}
                  />
              </View>
              <TouchableOpacity onPress={() => navigation.navigate("ProfileScreen")}>
                  <FontAwesome name="user-circle-o" size={32} color="#202E4A" />
              </TouchableOpacity>
          </View>

          <FlashList
              data={events}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                  const eventDate = new Date(item.event_datetime);
                  const durationMs = item.duration * 60 * 1000;
                  const eventEndTime = new Date(eventDate.getTime() + durationMs);

                  const eventStatus = getEventStatus(eventDate, eventEndTime);
                  const isLive = eventStatus === 'Live';

                  // // Function to calculate the time difference
                  // const calculateTimeDifference = (startDate, endDate) => {
                  //     const differenceMs = endDate - startDate; // Time difference in milliseconds

                  //     const minutes = Math.floor(differenceMs / (1000 * 60));
                  //     const hours = Math.floor(minutes / 60);
                  //     const days = Math.floor(hours / 24);
                  //     const weeks = Math.floor(days / 7);
                  //     const months = Math.floor(days / 30); // Approximation
                  //     const years = Math.floor(months / 12);

                  //     if (Math.abs(minutes) < 60) {
                  //         return `${minutes}m`; // Return minutes if less than an hour
                  //     } else if (Math.abs(hours) < 24) {
                  //         return `${hours}h`; // Return hours if less than a day
                  //     } else if (Math.abs(days) < 7) {
                  //         return `${days}d`; // Return days if less than a week
                  //     } else if (Math.abs(weeks) < 4) {
                  //         return `${weeks}w`; // Return weeks if less than a month
                  //     } else if (Math.abs(months) < 12) {
                  //         return `${months}m`; // Return months if less than a year
                  //     } else {
                  //         return `${years}y`; // Return years otherwise
                  //     }
                  // };

                  // // Calculate time difference between now and the event end time
                  // const timeUntilEvent = calculateTimeDifference(now, eventEndTime);

                  // // Check if the event is in the past or future
                  // const isInThePast = now > eventDate;

                  // // Ensure timeBeforeDisplayed removes any negative signs for display
                  // const timeBeforeDisplayed = Math.abs(parseInt(timeUntilEvent, 10));

                  // // Properly handle "away" or "ago"
                  // const timeDisplayed = `${timeBeforeDisplayed}${timeUntilEvent.slice(-1)}`; // Extracts the last character (m, h, d, w, m, y)

                  return (
                      <TouchableOpacity
                          onPress={() =>
                              navigation.navigate('Attendance', {
                                  eventId: item.id,
                                  eventDate: eventDate,
                                  eventStatus: eventStatus,
                              })
                          }
                          style={[
                              styles.eventHolder,
                              isLive && styles.liveEventHolder,
                          ]}
                      >
                          <Text 
                          style={styles.name} 
                          numberOfLines={1} 
                          ellipsizeMode="tail"
                          >
                            {item.name}</Text>
                          <Text style={styles.time}>
                          {eventStatus}
                          </Text>
                      </TouchableOpacity>
                  );
              }}
              estimatedItemSize={200}
              ListEmptyComponent={() => (
                  <View style={styles.noEventsContainer}>
                      <Text style={styles.noEventsText}>No events available.</Text>
                  </View>
              )}
          />

          <TouchableOpacity style={styles.createEventBtn} onPress={() => navigation.navigate("CreateEvent")}>
              <Text style={styles.createEventText}>New Event</Text>
          </TouchableOpacity>
      </View>
  )
}

export default AdminHome

const styles = StyleSheet.create({
  container:{
      flex: 1,
      backgroundColor:"#fff",
      paddingHorizontal:20,
      paddingVertical:10
  },
  header: {
      flexDirection:"row",
      justifyContent:'space-between',
      alignItems:"center",
      marginBottom:20,
  },
  greetingContainer: {
      flexDirection:'row',
      alignItems:'center',
  },
  greetingText: {
      fontSize:25,
      fontWeight:'bold',
  },
  waveImage: {
      width:30, 
      height:30, 
      marginLeft:10,
  },
  createEventBtn:{
      backgroundColor:"#202E4A",
      padding:20,
      alignSelf:'flex-end',
      borderRadius:10,
      position:"absolute",
      bottom:100,
      right:20
  },
  createEventText:{
      color:"#fff",
      fontSize:16,
      fontWeight:"700"
  },
  eventHolder:{
      paddingVertical:20,
      paddingHorizontal:10,
      flexDirection:'row',
      justifyContent:'space-between',
      borderBottomWidth:0.5,
      borderColor:'rgba(128,128,128,0.3)',
      borderRadius:10,
  },
  liveEventHolder:{
      backgroundColor: '#d4fcd4', // Light green background
      shadowColor: '#2ecc71', // Shadow color
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 3,
      elevation: 5, // For Android
  },
  
  name:{
      fontSize:16,
      fontWeight:"bold",
      flex:0.75
  },
  time:{
      fontSize:16,
      fontWeight:"500",
  },
  noEventsContainer: {
      alignItems: 'center',
      marginTop: 50,
  },
  noEventsText: {
      fontSize: 18,
      color: '#666',
  },
  loadingContainer: {
      flex:1,
      justifyContent:'center',
      alignItems:'center',
  }
})


