// Attendance.js
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import { FlashList } from '@shopify/flash-list';
import AntDesign from '@expo/vector-icons/AntDesign';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Entypo from '@expo/vector-icons/Entypo';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Fonts, FontSizes } from './Theme';

const Attendance = ({ navigation, route }) => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  const { eventId, eventDate, eventStatus } = route.params;

  useEffect(() => {
    let isMounted = true;

    const fetchAttendance = async () => {
      try {
        const token = await AsyncStorage.getItem('@jwt_token');
        if (!token) {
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
          const attendees = Array.isArray(response.data.attendees)
            ? response.data.attendees
            : [];

          console.log('Fetched attendance:', attendees);

          setAttendance(attendees);
          setLoading(false);
        } else if (response.status === 404 && isMounted) {
          console.log('No attendance records found for this event.');
          setAttendance([]);
          setLoading(false);
        } else if (isMounted) {
          Alert.alert('Error', 'Failed to fetch attendance.');
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching attendance:', error);
        if (isMounted) {
          if (error.response) {
            if (error.response.status === 404) {
              console.log('No attendance records found for this event.');
              setAttendance([]);
            } else {
              Alert.alert(
                'Error',
                error.response.data.message || 'Failed to fetch attendance.'
              );
            }
          } else if (error.request) {
            Alert.alert(
              'Network Error',
              'No response from server. Please check your internet connection.'
            );
          } else {
            Alert.alert('Error', 'An unexpected error occurred.');
          }
          setLoading(false);
        }
      }
    };

    fetchAttendance();

    const interval = setInterval(() => {
      fetchAttendance();
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [eventId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading attendance...</Text>
      </View>
    );
  }

  const displayQr = () => {
    if (eventStatus === 'Live') {
      return (
        <MaterialIcons name="qr-code-scanner" size={28} color={Colors.white} />
      );
    }
    return null;
  };

  // Handler for "Update Event" menu option
  const handleUpdateEvent = () => {
    setIsMenuVisible(false);
    navigation.navigate('UpdateEventScreen', { eventId });
  };

  // Handler for "Delete Event" menu option
  const handleDeleteEvent = () => {
    setIsMenuVisible(false);
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this event?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => performDeleteEvent(),
        },
      ],
      { cancelable: true }
    );
  };

  // Function to perform the delete operation
  const performDeleteEvent = async () => {
    try {
      const token = await AsyncStorage.getItem('@jwt_token');
      if (!token) {
        Toast.show({
          type: 'error',
          text1: 'Authentication Error',
          text2: 'You must be logged in as admin to delete events.',
          position: 'top',
          visibilityTime: 3000,
        });
        return;
      }

      const response = await axios.delete(
        `https://xalid-e35c939cdbe5.herokuapp.com/api/events/${eventId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Event deleted successfully.',
          position: 'top',
          visibilityTime: 3000,
        });
        navigation.goBack();
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.data.error || 'Failed to delete event.',
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error('Delete Event Error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An unexpected error occurred while deleting the event.',
        position: 'top',
        visibilityTime: 3000,
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <LinearGradient
        colors={[Colors.primary, Colors.secondary]}
        style={styles.header}
      >
        {/* Three-Dot Menu Icon */}
        <TouchableOpacity onPress={() => setIsMenuVisible(true)} style={styles.menuIcon}>
          <Entypo name="dots-three-horizontal" size={24} color={Colors.white} />
        </TouchableOpacity>

        <Text style={styles.headerText}>Attendance</Text>

        <TouchableOpacity
          onPress={() => {
            navigation.navigate('QrCodeDisplay', {
              eventId: eventId,
            });
          }}
          style={styles.qrIcon}
        >
          {displayQr()}
        </TouchableOpacity>
      </LinearGradient>

      {/* Menu Modal */}
      <Modal
        visible={isMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsMenuVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsMenuVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.menuContainer}>
              <TouchableOpacity style={styles.menuItem} onPress={handleUpdateEvent}>
                <AntDesign name="edit" size={20} color={Colors.darkGray} style={styles.menuIconStyle} />
                <Text style={styles.menuText}>Update Event</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={handleDeleteEvent}>
                <AntDesign name="delete" size={20} color={Colors.error} style={styles.menuIconStyle} />
                <Text style={[styles.menuText, { color: Colors.error }]}>Delete Event</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Attendance List */}
      <FlashList
        showsVerticalScrollIndicator={false}
        data={attendance}
        keyExtractor={(item) => item.studentId}
        renderItem={({ item }) => {
          if (!item || !item.checkInTime || !item.name || !item.schoolId) {
            return null;
          }

          const checkInTime = new Date(item.checkInTime);
          const eventStartTime = new Date(eventDate);

          if (isNaN(checkInTime) || isNaN(eventStartTime)) {
            return null;
          }

          let statusIcon = null;
          const timeDifference = checkInTime.getTime() - eventStartTime.getTime();

          if (timeDifference <= 300000) {
            // Within 5 minutes early
            statusIcon = <AntDesign name="checkcircle" size={24} color={Colors.success} />;
          } else if (timeDifference > 300000 && timeDifference <= 600000) {
            // Between 5 to 10 minutes late
            statusIcon = <AntDesign name="minuscircle" size={24} color={Colors.warning} />;
          } else if (timeDifference > 600000) {
            // More than 10 minutes late
            statusIcon = <AntDesign name="minuscircle" size={24} color={Colors.error} />;
          }

          return (
            <View style={styles.userHolder}>
              <View style={styles.userInfo}>
                <Image
                  source={require("../assets/images/user.png")}
                  style={styles.userPicture}
                />
                <View style={styles.nameIdHolder}>
                  <Text style={styles.userName}>{item.name}</Text>
                  <Text style={styles.userId}>{item.schoolId}</Text>
                </View>
              </View>
              {statusIcon}
            </View>
          );
        }}
        estimatedItemSize={200}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No one has checked in yet.</Text>
          </View>
        }
      />

      <Toast />
    </View>
  );
};

export default Attendance;

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  menuIcon: {
    padding: 5,
  },
  qrIcon: {
    padding: 5,
  },
  headerText: {
    fontSize: FontSizes.xlarge,
    fontWeight: 'bold',
    color: Colors.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.modalBackground,
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  menuContainer: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginTop: 60,
    marginRight: 20,
    width: 180,
    shadowColor: Colors.darkGray,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  menuIconStyle: {
    marginRight: 10,
  },
  menuText: {
    fontSize: FontSizes.medium,
    color: Colors.darkGray,
  },
  userHolder: {
    flexDirection: 'row',
    marginBottom: 15,
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: Colors.white,
    borderRadius: 12,
    marginHorizontal: 15,
    shadowColor: Colors.darkGray,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userPicture: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
    backgroundColor: Colors.lightGray,
  },
  nameIdHolder: {},
  userName: {
    fontWeight: '600',
    fontSize: FontSizes.medium,
    color: Colors.darkGray,
  },
  userId: {
    fontWeight: '400',
    fontSize: FontSizes.small,
    color: Colors.lightGray,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    fontSize: FontSizes.large,
    color: Colors.lightGray,
  },
});
