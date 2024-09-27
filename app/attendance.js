import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native'
import React, { useState, useEffect } from 'react';
import { FlashList } from '@shopify/flash-list';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Entypo from '@expo/vector-icons/Entypo';



const Attendance = ({navigation, route}) => {

    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);

    const { eventId, eventDate } = route.params; 
  
    useEffect(() => {
      const fetchAttendance = async () => {
        try {
          const token = await AsyncStorage.getItem('@jwt_token');
          if (!token) {
            Alert.alert("Authentication Error", "Unable to retrieve authentication token.");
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

          if (response.status === 200) {
            setAttendance(response.data.attendees);
          } else {
            Alert.alert('Error', 'Failed to fetch attendance.');
          }
        } catch (error) {
          console.error('Error fetching attendance:', error);
          if (error.response) {
            Alert.alert('Error', error.response.data.message || 'Failed to fetch attendance.');
          } else if (error.request) {
            Alert.alert('Network Error', 'No response from server. Please check your internet connection.');
          } else {
            Alert.alert('Error', 'An unexpected error occurred.');
          }
        } finally {
          setLoading(false);
        }
      };
  
      fetchAttendance();
    }, [eventId]);
  
    if (loading) {
      return (
        <View style={styles.container}>
          <Text>Loading attendance...</Text>
        </View>
      );
    }

    const {userDetails} = route.params;
  return (
    <View style={styles.container}>
        <View style={styles.header}>
            <Entypo name="dots-three-horizontal" size={24} color="black" />
            <Text style={styles.headerText}>Attendance</Text>
            <TouchableOpacity onPress={()=>{navigation.navigate("QrCodeDisplay",
        {
            eventId: eventId
        })}}>
                <MaterialIcons name="qr-code-scanner" size={24} color="black" />
            </TouchableOpacity>
        </View>
        <FlashList
        showsVerticalScrollIndicator={false}
            data={attendance}
            renderItem={({ item }) => {
                 // Determine the icon based on the status
                 const checkInTime = new Date(item.checkInTime);
                

                 let statusIcon = null;
                 if (checkInTime.getTime() - eventDate.getTime() <= 300000) {
                     statusIcon = <AntDesign name="checkcircle" size={24} color="green" />;
                 } else if (checkInTime.getTime() - eventDate.getTime() > 300000 && checkInTime.getTime() - eventDate.getTime() < 600000) {
                     statusIcon = <AntDesign name="closecircle" size={24} color="darkred" />;
                 } else if (checkInTime.getTime() - eventDate.getTime() >= 600000) {
                     statusIcon = <AntDesign name="minuscircle" size={24} color="orange" />;
                 }

                return(
                    <TouchableOpacity style={styles.userHolder}>
                        <View style={{flexDirection:'row'}}>
                            <Image 
                            source={{uri:"https://media.licdn.com/dms/image/v2/D5603AQGfhxWemGz6CQ/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1714452463712?e=1732752000&v=beta&t=nb2kSM7yR7hwKBDIs-UM0c3i2X-9wxEdueqjsB_wfRU"}}
                            style={styles.userPicture}
                            />
                            <View style={styles.nameIdHolder}>
                                <Text style={styles.userName}>{item.name}</Text>
                                <Text style={styles.userId}>{item.schoolId}</Text>
                            </View>
                        </View>
                        {statusIcon}
                    </TouchableOpacity>
                )
            }}
            estimatedItemSize={200}
        />
    </View>
  )
}

export default Attendance

const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor:"#fff",
        paddingHorizontal:20,
        paddingVertical:10
    },
    header:{
        flexDirection:'row',
        justifyContent:'space-between',
    },
    headerText:{
        fontSize:30,
        fontWeight:'bold',
        alignSelf:'center',
        marginBottom:20
    },
    userHolder:{
        flexDirection:'row',
        marginBottom:20,
        flex:1,
        justifyContent:'space-between'
    },
    userPicture:{
        width:40,
        height:40,
        borderRadius:50,
        marginRight:10
    },
    nameIdHolder:{

    },
    userName:{
        fontWeight:"700",
        fontSize:16
    },
    userId:{
        fontWeight:"500",
        fontSize:14
    },
})