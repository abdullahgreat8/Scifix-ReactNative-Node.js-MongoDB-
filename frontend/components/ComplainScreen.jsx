import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const ComplainScreen = ({ route, navigation }) => {
  const { complaint, refreshComplaints } = route.params;

  const handleAccept = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const user = JSON.parse(userData);

      if (user) {
        const updatedComplaint = { ...complaint, technician: user };

        const response = await axios.put(
          `http://192.168.2.253:5000/api/v1/complain/update/${complaint._id}`,
          updatedComplaint
        );

        if (response.data.success) {
          console.log('Complaint accepted successfully');
          refreshComplaints();
          navigation.goBack();
        } else {
          console.error('Failed to accept the complaint:', response.data.message);
        }
      }
    } catch (error) {
      console.error('Error accepting complaint:', error);
    }
  };

  const handleResolve = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const user = JSON.parse(userData);

      if (user) {
        const updatedComplaint = { ...complaint, technician: user, status: 'Resolved' };

        const response = await axios.put(
          `http://192.168.2.253:5000/api/v1/complain/update/${complaint._id}`,
          updatedComplaint
        );

        if (response.data.success) {
          console.log('Complaint resolved successfully');
          refreshComplaints();
          navigation.goBack();
        } else {
          console.error('Failed to resolve the complaint:', response.data.message);
        }
      }
    } catch (error) {
      console.error('Error resolving complaint:', error);
    }
  };

  const isResolved = complaint.status === 'Resolved';
  const isAssignedToTechnician = complaint.technician != null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Complain Details</Text>
      <View style={styles.formContainer}>
        <TouchableOpacity style={styles.imageContainer}>
          <Image source={{ uri: complaint.image }} style={styles.image} />
        </TouchableOpacity>
        <View style={styles.infoContainer}>
          <TouchableOpacity>
            <Text style={styles.infoText}>Floor: {complaint.floor}</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text style={styles.infoText}>Exhibit: {complaint.exhibit}</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text style={styles.infoText}>Description: {complaint.description}</Text>
          </TouchableOpacity>
          <TouchableOpacity>
            <Text style={styles.infoText}>Complained by: {complaint.complainedBy}</Text>
          </TouchableOpacity>
        </View>
        {!isResolved && (
          <TouchableOpacity
            style={styles.acceptButton}
            onPress={isAssignedToTechnician ? handleResolve : handleAccept}
          >
            <Text style={styles.acceptButtonText}>
              {isAssignedToTechnician ? 'Resolved' : 'Accept'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E0F7FA',
    padding: 20,
    paddingTop: 30,
  },
  title: {
    marginTop: 20,
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: 'black',
  },
  formContainer: {
    backgroundColor: '#9ad9ea',
    borderRadius: 10,
    padding: 20,
    marginTop: 40,
  },
  imageContainer: {
    backgroundColor: '#9ad9ea',
    height: 350,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  infoContainer: {
    marginBottom: 20,
  },
  infoText: {
    fontSize: 18,
    marginBottom: 10,
    color: 'black',
    fontWeight: 'bold',
  },
  acceptButton: {
    backgroundColor: '#00A36C',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: 18,
    color: 'white',
  },
});

export default ComplainScreen;
