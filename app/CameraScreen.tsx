import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  Button, 
  View, 
  Alert, 
  SafeAreaView 
} from 'react-native';
import { Camera, useCameraPermissions, CameraType, CameraView } from 'expo-camera';
import { BarCodeScannerResult } from 'expo-barcode-scanner';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError } from 'axios';


export default function CameraScreen() {
  const [scanned, setScanned] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    // Camera permissions are not granted yet.
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <Button onPress={requestPermission} title="Grant Permission" />
      </View>
    );
  }

  const handleBarCodeScanned = async (data: BarCodeScannerResult) => {
    if (!scanned) {
      setScanned(true);
      try {
        // Parse the QR code data
        const qrData = JSON.parse(data.data);
        const { eventId, timestamp, token } = qrData;

        // Get the student's token from AsyncStorage
        const studentToken = await AsyncStorage.getItem('@jwt_token');

        if (!studentToken) {
          Alert.alert('Error', 'You must be logged in to check in');
          return;
        }

        // Send POST request to record attendance
        const response = await axios.post(
          'https://xalid-e35c939cdbe5.herokuapp.com/api/attendance/checkin',
          {
            eventId,
            timestamp,
            token,
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${studentToken}`,
            },
          }
        );

        if (response.status === 200) {
          Alert.alert('Success', 'Attendance recorded successfully');
        } else {
          Alert.alert('Error', response.data.error || 'Failed to record attendance');
        }
      } catch (error) {
        console.error('Check-in Error:', error);

        if (axios.isAxiosError(error)) {
          if (error.response && error.response.data && error.response.data.error) {
            Alert.alert('Error', error.response.data.error);
          } else {
            Alert.alert('Error', 'Failed to record attendance');
          }
        } else {
          Alert.alert('Error', 'An unexpected error occurred.');
        }
      }
    }
  };
  return (
    <SafeAreaView style={styles.container}>
      {/* Custom Header */}
      {/* <View style={styles.header}>
        <Text style={styles.headerText}>SCAN CODE</Text>
      </View> */}

      {/* Camera View */}
      <CameraView
        onBarcodeScanned={handleBarCodeScanned}
        style={styles.camera}
        //type={"back"}
      >
        {scanned && (
          <View style={styles.scanAgainContainer}>
            <Button title={'Tap to Scan Again'} onPress={() => setScanned(false)} />
          </View>
        )}
      </CameraView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    textAlign: 'center',
    padding: 10,
    marginBottom: 10,
    fontSize: 16,
  },
  header: {
    height: 60, // Adjust height as needed
    backgroundColor: '#202E4A', // Header background color
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 15, // For status bar spacing
  },
  headerText: {
    color: '#fff', // Header text color
    fontSize: 20,
    fontWeight: 'bold',
  },
  camera: {
    flex: 1,
  },
  scanAgainContainer: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
  },
});
