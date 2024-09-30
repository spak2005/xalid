import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { FlashList } from '@shopify/flash-list';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Entypo from '@expo/vector-icons/Entypo';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Attendance = ({ navigation, route }) => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  const { eventId, eventDate, eventStatus } = route.params;

  useEffect(() => {
    let isMounted = true; // Flag to prevent state updates on unmounted component

    const fetchAttendance = async () => {
      try {
        const token = await AsyncStorage.getItem('@jwt_token');
        if (!token) {
          // If token is missing, set attendance to empty and stop loading
          console.log('Authentication token not found.');
          if (isMounted) {
            setAttendance([]);
            setLoading(false);
          }
          return;
        }

        const response = await axios.get(
          `https://xalid-e35c939cdbe5.herokuapp.com/api/attendance/${eventId}`,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 200 && isMounted) {
          // Ensure that attendees is always an array
          const attendees = Array.isArray(response.data.attendees)
            ? response.data.attendees
            : [];

          console.log('Fetched attendance:', attendees); // For debugging

          setAttendance(attendees);
          setLoading(false);
        } else if (response.status === 404 && isMounted) {
          // If server returns 404, treat it as no attendance
          console.log('No attendance records found for this event.');
          setAttendance([]);
          setLoading(false);
        } else if (isMounted) {
          // For other non-200 statuses, treat as an error
          Alert.alert('Error', 'Failed to fetch attendance.');
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching attendance:', error);
        if (isMounted) {
          if (error.response) {
            if (error.response.status === 404) {
              // If 404, treat as no attendance without alerting
              console.log('No attendance records found for this event.');
              setAttendance([]);
            } else {
              // For other response errors, show an alert
              Alert.alert(
                'Error',
                error.response.data.message || 'Failed to fetch attendance.'
              );
            }
          } else if (error.request) {
            // Network error
            Alert.alert(
              'Network Error',
              'No response from server. Please check your internet connection.'
            );
          } else {
            // Other errors
            Alert.alert('Error', 'An unexpected error occurred.');
          }
          setLoading(false);
        }
      }
    };


    // Fetch attendance immediately when the component mounts
    fetchAttendance();

    // Set up a timer to fetch attendance every 5 seconds
    const interval = setInterval(() => {
      fetchAttendance();
    }, 5000);

    // Clean up the interval when the component unmounts
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [eventId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading attendance...</Text>
        <ActivityIndicator size="large" color="#202E4A" />
      </View>
    );
  }

  const displayQr = ()=>{
  if(eventStatus === "Live"){
    return (
      <MaterialIcons name="qr-code-scanner" size={24} color="black" />
    )
  }
}

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
       <TouchableOpacity>
        <Entypo name="dots-three-horizontal" size={24} color="black" />  
       </TouchableOpacity>
        <Text style={styles.headerText}>Attendance</Text>
        <TouchableOpacity
          onPress={() => {
            navigation.navigate('QrCodeDisplay', {
              eventId: eventId,
            });
          }}
        >
          {displayQr()}
        </TouchableOpacity>
      </View>

      {/* Attendance List */}
      <FlashList
        showsVerticalScrollIndicator={false}
        data={attendance}
        keyExtractor={(item) => item.studentId} // Ensure each item has a unique key
        renderItem={({ item }) => {
          // Defensive checks to prevent errors
          if (
            !item ||
            !item.checkInTime ||
            !item.name ||
            !item.schoolId
          ) {
            return null; // Skip rendering if item is invalid
          }

          const checkInTime = new Date(item.checkInTime);
          const eventStartTime = new Date(eventDate);

          // Validate dates
          if (isNaN(checkInTime) || isNaN(eventStartTime)) {
            return null; // Skip if dates are invalid
          }

          let statusIcon = null;
          const timeDifference = checkInTime.getTime() - eventStartTime.getTime();

          if (timeDifference <= 300000) {
            // Within 5 minutes early
            statusIcon = <AntDesign name="checkcircle" size={24} color="green" />;
          } else if (timeDifference > 300000 && timeDifference <= 600000) {
            // Between 5 to 10 minutes late
            statusIcon = <AntDesign name="minuscircle" size={24} color="orange" />;
          } else if (timeDifference > 600000) {
            // More than 10 minutes late
            statusIcon = <AntDesign name="minuscircle" size={24} color="darkred" />;
          }

          return (
            <TouchableOpacity style={styles.userHolder}>
              <View style={styles.userInfo}>
                <Image
                  source={{
                    uri: 'https://media.licdn.com/dms/image/v2/D5603AQGfhxWemGz6CQ/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714452463712?e=1732752000&v=beta&t=nb2kSM7yR7hwKBDIs-UM0c3i2X-9wxEdueqjsB_wfRU',
                  }}
                  style={styles.userPicture}
                />
                <View style={styles.nameIdHolder}>
                  <Text style={styles.userName}>{item.name}</Text>
                  <Text style={styles.userId}>{item.schoolId}</Text>
                </View>
              </View>
              {statusIcon}
            </TouchableOpacity>
          );
        }}
        estimatedItemSize={200}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No one has checked in yet.</Text>
          </View>
        }
      />
    </View>
  );
};

export default Attendance;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center', // Vertically center the header content
    marginBottom: 20,
  },
  headerText: {
    fontSize: 30,
    fontWeight: 'bold',
    alignSelf: 'center',
  },
  userHolder: {
    flexDirection: 'row',
    marginBottom: 10,
    justifyContent: 'space-between',
    alignItems: 'center', // Vertically center the row content
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    elevation: 1, // Add shadow for Android
    shadowColor: '#000', // Add shadow for iOS
    shadowOffset: { width: 0, height: 1 }, // Shadow offset for iOS
    shadowOpacity: 0.1, // Shadow opacity for iOS
    shadowRadius: 1, // Shadow radius for iOS
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userPicture: {
    width: 40,
    height: 40,
    borderRadius: 50,
    marginRight: 10,
    backgroundColor: '#ccc', // Placeholder background color
  },
  nameIdHolder: {},
  userName: {
    fontWeight: '700',
    fontSize: 16,
    color: '#333',
  },
  userId: {
    fontWeight: '500',
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#888',
  },
});
