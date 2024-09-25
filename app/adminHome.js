import { StyleSheet, Text, TouchableOpacity, View, Button, Image } from 'react-native'
import React from 'react'
import FontAwesome from '@expo/vector-icons/FontAwesome';
import axios from 'axios';
import { FlashList } from '@shopify/flash-list';
import { events } from "./data.js";


const AdminHome = ({navigation}) => {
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
                return(
                    <TouchableOpacity onPress={()=>{navigation.navigate("Attendance", {
                    userDetails: item
                    }
                    )}} 
                    style={[
                        styles.eventHolder,
                        item.time === "live" && styles.liveEventHolder
                    ]}
                    >
                        <Text style={styles.name}>{item.name}</Text>
                        <Text style={styles.time}>{item.time}</Text>
                    </TouchableOpacity>
                )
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

