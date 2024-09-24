import { StyleSheet, Text, TouchableOpacity, View, Button } from 'react-native'
import React from 'react'
import FontAwesome from '@expo/vector-icons/FontAwesome';
import axios from 'axios';
import { FlashList } from '@shopify/flash-list';
import { events } from "./data.js";



const AdminHome = ({navigation}) => {
  return (
    <View style={styles.container}>
        <TouchableOpacity style={{alignSelf:'flex-end', marginBottom:10}}>
            <FontAwesome name="user-circle-o" size={32} color="#202E4A" />
        </TouchableOpacity>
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
                    )}} style={styles.eventHolder}>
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
    name:{
        fontSize:16,
        fontWeight:"bold",

    },
    time:{
        fontSize:16,
        fontWeight:"500",
    },
})