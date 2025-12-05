import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, Animated, Image, TouchableOpacity, FlatList, Text } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import ComplainScreen from './ComplainScreen';

const Stack = createStackNavigator();
const Tab = createMaterialTopTabNavigator();

const getColorForComplaint = (status, technician) => {
  if (status === 'Pending' && !technician) {
    return '#EE4B2B';
  } else if (status === 'Pending' && technician) {
    return '#FFEB3B'; 
  } else if (status === 'Resolved') {
    return '#00A36C'; 
  } else {
    return '#FFBF00'; 
  }
};

// Component to render each complaint item
const ComplaintItem = ({ item, animation, navigation }) => (
  <TouchableOpacity onPress={() => navigation.navigate('ComplainScreen', { complaint: item })}>
    <Animated.View style={[styles.complaintItem, { backgroundColor: item.color, opacity: animation }]}>
      <Image source={{ uri: item.image }} style={styles.complaintImage} />
      <View style={styles.complaintContent}>
        <Text style={styles.complaintText}>Floor: {item.floor}</Text>
        <Text style={styles.complaintText}>Exhibit: {item.exhibit}</Text>
        <Text style={styles.complaintText}>{item.location}</Text>
        <Text style={styles.complaintText}>Complainer: {item.complainedBy}</Text>
      </View>
    </Animated.View>
  </TouchableOpacity>
);

const ComplaintsScreen = ({ data, navigation }) => {
  const animations = useRef([]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      animations.current.forEach(animation => animation.setValue(0));
      const animationsArray = animations.current.map((animation, index) =>
        Animated.timing(animation, {
          toValue: 1,
          duration: 800,
          delay: index * 0.001,
          useNativeDriver: true,
        })
      );
      Animated.stagger(200, animationsArray).start();
    });

    return unsubscribe;
  }, [navigation]);

  const renderItem = ({ item, index }) => {
    if (!animations.current[index]) {
      animations.current[index] = new Animated.Value(0);
    }

    return (
      <ComplaintItem
        item={item}
        animation={animations.current[index]}
        navigation={navigation}
      />
    );
  };

  return (
    <FlatList
      data={data}
      renderItem={renderItem}
      keyExtractor={(item, index) => index.toString()}
      contentContainerStyle={styles.container}
    />
  );
};

const WorkerPage = () => {
  const [complaintsData, setComplaintsData] = useState([]);
  const [myComplaintsData, setMyComplaintsData] = useState([]);

  const fetchComplaints = async () => {
    try {
      const response = await fetch('http://192.168.2.253:5000/api/v1/complain/getAll');
      const data = await response.json();
      if (data.success) {
        const userId = await AsyncStorage.getItem('userId');
        
        const newComplaints = data.complains.filter(
          complaint => complaint.status === 'Pending' && !complaint.technician
        );

        const assignedComplaints = data.complains.filter(
          complaint => complaint.technician === userId
        );

        setComplaintsData(newComplaints.map(complaint => ({
          _id: complaint._id,
          floor: complaint.floor,
          exhibit: complaint.exhibit,
          color: getColorForComplaint(complaint.status, complaint.technician),
          image: complaint.image.url,
          description: complaint.description,
          complainedBy: complaint.complainer ? complaint.complainer.name : "Not Available",
          location: complaint.location,
          technician: complaint.technician,
          status: complaint.status
        })));
        
        setMyComplaintsData(assignedComplaints.map(complaint => ({
          _id: complaint._id,
          floor: complaint.floor,
          exhibit: complaint.exhibit,
          color: getColorForComplaint(complaint.status, complaint.technician),
          image: complaint.image.url,
          description: complaint.description,
          complainedBy: complaint.complainer ? complaint.complainer.name : "Not Available",
          location: complaint.location,
          technician: complaint.technician,
          status: complaint.status
        })));
      }
    } catch (error) {
      console.error('Error fetching complaints:', error);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  useEffect(() => {
    const checkUserStatusAndRegister = async () => {
      const userStatus = await AsyncStorage.getItem('userStatus');
      const userId = await AsyncStorage.getItem('userId');

      if (userStatus === 'Technician' && userId) {
        registerForPushNotificationsAsync().then(token => {
          if (token) {
            AsyncStorage.setItem('pushToken', token);
            sendTokenToBackend(token, userId);
          }
        });
      }
    };

    checkUserStatusAndRegister();

    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
    });

    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification response:', response);
    });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);

  const registerForPushNotificationsAsync = async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        alert('Failed to get push token for push notification!');
        return;
      }
      const token = (await Notifications.getExpoPushTokenAsync()).data;
      console.log('Push token:', token);
      return token;
    } catch (error) {
      console.error('Error generating push token:', error);
    }
  };

  const sendTokenToBackend = async (token, userId) => {
    try {
      const response = await axios.post('http://192.168.2.253:5000/api/v1/users/push-token', {
        token,
        userId,
      });
      console.log('Token sent to backend:', response.data);
    } catch (error) {
      console.error('Error sending token to backend:', error);
    }
  };

  return (
    <Stack.Navigator>
      <Stack.Screen name="Tabs" options={{ headerShown: false }}>
        {() => (
          <Tab.Navigator>
            <Tab.Screen name="New Complaints">
              {props => <ComplaintsScreen {...props} data={complaintsData} refreshComplaints={fetchComplaints} />}
            </Tab.Screen>
            <Tab.Screen name="My Complaints">
              {props => <ComplaintsScreen {...props} data={myComplaintsData} refreshComplaints={fetchComplaints} />}
            </Tab.Screen>
          </Tab.Navigator>
        )}
      </Stack.Screen>
      <Stack.Screen 
        name="ComplainScreen" 
        component={ComplainScreen} 
        options={{ headerShown: false }}
        initialParams={{ refreshComplaints: fetchComplaints }}
      />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  complaintItem: {
    borderRadius: 6,
    padding: 20,
    marginVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.36,
    shadowRadius: 6.68,
    elevation: 11,
  },
  complaintImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  complaintContent: {
    marginLeft: 5,
  },
  complaintText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
export default WorkerPage;
