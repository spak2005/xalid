import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Image, Alert, ActivityIndicator, Text } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const QrCodeDisplay = ({ navigation, route }) => {
  const { eventId } = route.params;
  const [qrCodeData, setQrCodeData] = useState(null); // State to store QR code data
  const [loading, setLoading] = useState(true); // State to manage loading

  useEffect(() => {
    let isMounted = true; // Flag to prevent state updates on unmounted component

    const fetchQrCode = async () => {
      try {
        // Retrieve the admin token from AsyncStorage
        const token = await AsyncStorage.getItem('@jwt_token');
        if (!token) {
          Alert.alert('Authentication Error', 'Unable to retrieve authentication token.');
          return;
        }

        // Make the GET request to the QR code generation API
        const response = await axios.get(
          `https://xalid-e35c939cdbe5.herokuapp.com/api/qr/${eventId}`,
          {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }
        );

        // Check if the response is successful
        if (response.status === 200 && response.data.qrImage) {
          if (isMounted) {
            setQrCodeData(response.data.qrImage); // Store the base64 QR code image
            setLoading(false); // Stop the loading indicator
          }
        } else {
          Alert.alert('Error', 'Failed to generate QR code.');
        }
      } catch (error) {
        console.error('Error fetching QR code:', error);
        if (error.response) {
          Alert.alert('Error', error.response.data.message || 'Failed to generate QR code.');
        } else if (error.request) {
          Alert.alert(
            'Network Error',
            'No response from server. Please check your internet connection.'
          );
        } else {
          Alert.alert('Error', 'An unexpected error occurred.');
        }
      }
    };

    // Fetch the QR code immediately when the component mounts
    fetchQrCode();

    // Set up a timer to fetch the QR code every 5 seconds
    const interval = setInterval(() => {
      fetchQrCode();
    }, 5000);

    // Clean up the interval when the component unmounts
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [eventId]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#202E4A" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {qrCodeData ? (
        <Image
          style={styles.qrImage}
          source={{ uri: qrCodeData }} // Use the base64 image as the source
        />
      ) : (
        <Text>No QR code available</Text>
      )}
    </View>
  );
};

export default QrCodeDisplay;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  qrImage: {
    width: 300, // Adjust the size of the QR code
    height: 300,
    resizeMode: 'contain',
  },
});
