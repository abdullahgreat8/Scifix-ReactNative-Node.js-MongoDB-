import React, { useEffect, useState } from 'react';
import { View, TextInput, StyleSheet, Image, TouchableOpacity, Text, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

const LoginPage = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [results, setResults] = useState(null); // State to store the results

  const API_URL = 'http://192.168.2.253:5000/api/v1/login'; // Use your local IP address

  useEffect(() => {
    // Configure notification handler
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
  }, []);

  const handleLogin = async () => {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setResults(data); // Store the result
        console.log('Login successful:', data);

        // Store token in AsyncStorage
        await AsyncStorage.setItem('token', data.token);
        await AsyncStorage.setItem('userStatus', data.user.status);
        await AsyncStorage.setItem('userId', data.user._id);
        await AsyncStorage.setItem('user', JSON.stringify(data.user));
        

        // Schedule a notification
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Login Successful',
            body: 'Welcome to SciFix!',
          },
          trigger: null, // Trigger immediately
        });

        // Navigate based on user status
        if (data.user.status.toLowerCase() === 'admin' || data.user.status === 'Developer') {
          navigation.navigate('Dashboard');
          // navigation.navigate('Home');
        } else if (data.user.status.toLowerCase() === 'complainer') {
          navigation.navigate('Home');
        } else if (data.user.status.toLowerCase() === 'technician') {
          navigation.navigate('WorkerPage');
        } else {
          Alert.alert('Error', 'Unknown user status');
        }
      } else {
        console.log('Login failed:', data);
        Alert.alert('Login failed', data.message || 'Something went wrong');
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Failed to connect to the server');
    }
  };

  return (
    <View style={styles.container}>
      <Image
        source={require('../assets/images/logo2.png')} // Replace with your logo path
        style={styles.logo}
      />
      <View style={styles.loginContainer}>
        <Text style={styles.heading}>Welcome to SciFix</Text>
        <Text style={styles.details}>Enter your credentials</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#E0F7FA',
    paddingTop: 20,
  },
  logo: {
    width: 300,
    height: 200,
    marginVertical: 40,
  },
  loginContainer: {
    width: '100%',
    backgroundColor: '#FF5733',
    borderRadius: 40,
    padding: 20,
    alignItems: 'center',
    height: '80%',
    marginTop: 10,
  },
  heading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 30,
    marginTop: 15,
  },
  details: {
    fontSize: 15,
    color: '#fff',
  },
  input: {
    width: '100%',
    height: 50,
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 5,
    paddingHorizontal: 10,
    marginVertical: 10,
  },
  buttonContainer: {
    marginTop: 20,
    width: '25%',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#c61f26',
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 12,
    height: 45,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 3.5,
    elevation: 6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 20,
  },
});

export default LoginPage;
