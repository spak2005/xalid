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

  return (
    <SafeAreaView style={styles.container}>
      {/* Custom Header */}
      {/* <View style={styles.header}>
        <Text style={styles.headerText}>SCAN CODE</Text>
      </View> */}

      {/* Camera View */}
      <CameraView
        onBarcodeScanned={(data: BarCodeScannerResult) => {
          if (!scanned) {
            console.log(data.data);
            setScanned(true);
            Alert.alert('Scanned!', `Bar code with data ${data.data} has been scanned!`);
            // Optionally, navigate or perform other actions here
          }
        }}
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
