import { StyleSheet, Text, View, TouchableOpacity, Image } from 'react-native'
import React from 'react'
import { FlashList } from '@shopify/flash-list';
import AntDesign from '@expo/vector-icons/AntDesign';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';

const Attendance = ({navigation, route}) => {
    const {userDetails} = route.params;
  return (
    <View style={styles.container}>
        <View>
            <Text style={styles.header}>Attendance</Text>
        </View>
        <FlashList
        showsVerticalScrollIndicator={false}
            data={userDetails.attendance}
            renderItem={({ item }) => {
                 // Determine the icon based on the status
                 let statusIcon = null;
                 if (item.status === "On-time") {
                     statusIcon = <AntDesign name="checkcircle" size={24} color="green" />;
                 } else if (item.status === "Tardy") {
                     statusIcon = <AntDesign name="closecircle" size={24} color="darkred" />;
                 } else if (item.status === "Absent") {
                     statusIcon = <AntDesign name="minuscircle" size={24} color="orange" />;
                 }

                return(
                    <TouchableOpacity style={styles.userHolder}>
                        <View style={{flexDirection:'row'}}>
                            <Image 
                            source={{uri:item.image}}
                            style={styles.userPicture}
                            />
                            <View style={styles.nameIdHolder}>
                                <Text style={styles.userName}>{item.name}</Text>
                                <Text style={styles.userId}>{item.userId}</Text>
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