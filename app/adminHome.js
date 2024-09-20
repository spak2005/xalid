import { StyleSheet, Text, TouchableOpacity, View, Button } from 'react-native'
import React from 'react'
import FontAwesome from '@expo/vector-icons/FontAwesome';


const AdminHome = ({navigation}) => {
  return (
    <View style={styles.container}>
        <TouchableOpacity style={{alignSelf:'flex-end'}}>
            <FontAwesome name="user-circle-o" size={32} color="#202E4A" />
        </TouchableOpacity>
        <View style={{alignSelf:'center', justifyContent:'center', flex:1}}>
            <Text style={{fontSize:38, fontWeight:'700'}}>No events yet</Text>
        </View>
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
    }
})