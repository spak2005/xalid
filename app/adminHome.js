import { StyleSheet, Text, TouchableOpacity, View, Button, Image } from 'react-native'
import React, { useState, useEffect } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import axios from 'axios';
import { FlashList } from '@shopify/flash-list';
import { events } from "./data.js";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import { JWT_TOKEN_KEY } from './constants';



const AdminHome = ({navigation}) => {
    
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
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
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading events...</Text>
      </View>
    );
  }


  return (
    <View style={styles.container}>
        <View style={{flexDirection:"row", justifyContent:'space-between', alignContent:"center", marginBottom:20}}>
            <View style={{flexDirection:'row'}}>
                <Text style={{fontSize:25, fontWeight:'bold'}}>Hi Israel</Text>
                <Image
                    source={require("../assets/images/wave.png")}
                    style={{width:30, height:30, marginLeft:10}}
                />
            </View>
            <TouchableOpacity onPress={()=>navigation.navigate("ProfileScreen")}>
                <FontAwesome name="user-circle-o" size={32} color="#202E4A" />
            </TouchableOpacity>
        </View>
        {/* <View style={{alignSelf:'center', justifyContent:'center', flex:1}}>
            <Text style={{fontSize:38, fontWeight:'700'}}>No events yet</Text>
        </View> */}

<FlashList
  data={events}
  showsVerticalScrollIndicator={false}
  renderItem={({ item }) => {
    const eventDate = new Date(item.event_datetime);
    const durationMs = item.duration * 60 * 1000;
    const eventEndTime = new Date(eventDate.getTime() + durationMs);
    
    const now = new Date();
    const isLive = now >= eventDate && now <= eventEndTime;

    // Function to calculate the time difference
    const calculateTimeDifference = (startDate, endDate) => {
      const differenceMs = endDate - startDate; // Time difference in milliseconds

      const minutes = Math.floor(differenceMs / (1000 * 60));
      const hours = Math.floor(minutes / 60);
      const days = Math.floor(hours / 24);
      const weeks = Math.floor(days / 7);
      const months = Math.floor(days / 30); // Approximation
      const years = Math.floor(months / 12);

      if (Math.abs(minutes) < 60) {
        return `${minutes}m`; // Return minutes if less than an hour
      } else if (Math.abs(hours) < 24) {
        return `${hours}h`; // Return hours if less than a day
      } else if (Math.abs(days) < 7) {
        return `${days}d`; // Return days if less than a week
      } else if (Math.abs(weeks) < 4) {
        return `${weeks}w`; // Return weeks if less than a month
      } else if (Math.abs(months) < 12) {
        return `${months}m`; // Return months if less than a year
      } else {
        return `${years}y`; // Return years otherwise
      }
    };

    // Calculate time difference between now and the event start time
    const timeUntilEvent = calculateTimeDifference(now, eventEndTime);

    // Check if the event is in the past or future
    const isInThePast = now > eventDate;

    // Ensure timeBeforeDisplayed removes any negative signs for display
    const timeBeforeDisplayed = Math.abs(parseInt(timeUntilEvent, 10));

    // Properly handle "away" or "ago"
    const timeDisplayed = `${timeBeforeDisplayed}${timeUntilEvent.slice(-1)}`; // Extracts the last character (m, h, d, w, m, y)

    return (
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('Attendance', {
            // userDetails: item,
            eventId: item.id,
            eventDate: eventDate,
          })
        }
        style={[
          styles.eventHolder,
          isLive && styles.liveEventHolder,
        ]}
      >
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.time}>
          {isLive
            ? 'Live'
            : `${timeDisplayed} ${isInThePast ? 'ago' : 'away'}`}
        </Text>
      </TouchableOpacity>
    );
  }}
  estimatedItemSize={200}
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

    },
    time:{
        fontSize:16,
        fontWeight:"500",
    },
})

