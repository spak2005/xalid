import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  Button, 
  View, 
  Alert, 
  SafeAreaView,
  TouchableOpacity,
  Linking
} from 'react-native';
import { Camera, useCameraPermissions, CameraType, CameraView } from 'expo-camera';
import { BarCodeScannerResult } from 'expo-barcode-scanner';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError } from 'axios';
import { FontAwesome } from '@expo/vector-icons';


export default function CameraScreen({navigation}) {
  const [scanned, setScanned] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  const openAppSettings = () => {
    Alert.alert(
      'Camera Permission Required',
      'Camera access is required to scan QR codes. Please enable camera access in the app settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ],
      { cancelable: true }
    );
  };


  if (!permission) {
    // Camera permissions are still loading.
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <Button
          onPress={async () => {
            const { status } = await requestPermission();
            if (status === 'denied') {
              openAppSettings();
            }
          }}
          title="Grant Permission"
        />
      </View>
    );
  }


  const handleBarCodeScanned = async ({ data }) => {
    if (!scanned) {
      setScanned(true);
      try {
        console.log('Scanned Data:', data); // Log the raw scanned data
  
        // Parse the QR code data
        const qrData = JSON.parse(data); // Corrected parsing
        const { eventId, timestamp, token } = qrData;
  
        console.log('Parsed QR Data:', qrData); // Log the parsed QR data
  
        // Get the student's token from AsyncStorage
        const studentToken = await AsyncStorage.getItem('@jwt_token');
  
        if (!studentToken) {
          Alert.alert('Error', 'You must be logged in to check in');
          return;
        }
  
        // Send POST request to record attendance
        const response = await axios.post(
          'https://xalid-e35c939cdbe5.herokuapp.com/api/qr/verify',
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
        } else if (error instanceof SyntaxError) {
          Alert.alert('Error', 'Invalid QR code format');
        } else {
          Alert.alert('Error', 'An unexpected error occurred.');
        }
      }
    }
  };
  return (
    <SafeAreaView style={styles.container}>

      <CameraView
        onBarcodeScanned={handleBarCodeScanned}
        style={styles.camera}
        //type={"back"}
      >
              {/* Profile Icon */}
      <View style={{alignContent:'center', justifyContent:'center'}}>
        <View style={{paddingVertical:12, paddingHorizontal:8, backgroundColor:'rgba(0,0,0,0.4)', borderRadius:10, alignSelf:'center', position: 'absolute', top:20}}>
          <Text style={{color:'#fff', fontWeight:"500", opacity:1}}>Find a code to scan</Text>
        </View>
        <TouchableOpacity
          style={styles.profileIcon}
          onPress={() => navigation.navigate('ProfileScreen')}
        >
          <FontAwesome name="user-circle-o" size={35} color="#fff" />
        </TouchableOpacity>
      </View>
      <View>

      </View>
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
  profileIcon: {
    position: 'absolute',
    top: 20, 
    right: 20, 
    zIndex: 1, 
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
