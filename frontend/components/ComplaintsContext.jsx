import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const ComplaintsContext = createContext();

export const useComplaints = () => useContext(ComplaintsContext);

export const ComplaintsProvider = ({ children }) => {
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
          complainedBy: complaint.complainer.name,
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
          complainedBy: complaint.complainer.name,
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

  return (
    <ComplaintsContext.Provider value={{ complaintsData, myComplaintsData, fetchComplaints }}>
      {children}
    </ComplaintsContext.Provider>
  );
};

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
