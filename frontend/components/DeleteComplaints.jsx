import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Image, TouchableOpacity, FlatList, Alert, BackHandler } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

// Function to determine color based on status and technician
const getColorForComplaint = (status, technician) => {
  if (status === 'Pending' && !technician) {
    return '#EE4B2B'; // Red color for pending and no technician assigned
  } else if (status === 'Pending' && technician) {
    return '#FFEB3B'; // Yellow color for pending and technician assigned
  } else if (status === 'Resolved') {
    return '#00A36C'; // Green color for resolved
  } else {
    return '#FFBF00'; // Default color
  }
};

const ComplaintItem = ({ floor, location, color, animation, image, selected, onPress }) => (
  <TouchableOpacity onPress={onPress}>
    <Animated.View style={[styles.complaintItem, { backgroundColor: color, opacity: animation }]}>
      <Image source={{ uri: image }} style={styles.complaintImage} />
      <View style={styles.complaintContent}>
        <Text style={styles.complaintText}>{`Floor: ${floor}`}</Text>
        <Text style={styles.complaintText}>{location}</Text>
      </View>
      {selected && <View style={[styles.selectionIndicator, styles.selected]} />}
    </Animated.View>
  </TouchableOpacity>
);

const ComplaintsScreen = ({ data, selectedComplaints, handlePress, handleCancel, deleteSelectedComplaints, selectAllComplaints }) => {
  const animations = useRef([]);

  useEffect(() => {
    animations.current.forEach(animation => animation.setValue(0));
    const animationsArray = animations.current.map((animation, index) =>
      Animated.timing(animation, {
        toValue: 1,
        duration: 800,
        delay: index * 200,
        useNativeDriver: true,
      })
    );
    Animated.stagger(200, animationsArray).start();
  }, [data]);

  const renderItem = ({ item, index }) => {
    if (!animations.current[index]) {
      animations.current[index] = new Animated.Value(0);
    }

    return (
      <ComplaintItem
        floor={item.floor}
        location={item.exhibit}
        color={item.color}
        animation={animations.current[index]}
        image={item.image}
        selected={selectedComplaints.includes(item._id)}
        onPress={() => handlePress(item._id)}
      />
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MaterialIcons name="delete" size={30} color="black" />
        <Text style={styles.headerText}>Delete Complaints</Text>
        <TouchableOpacity style={styles.selectAllButton} onPress={selectAllComplaints}>
          <Text style={styles.selectAllButtonText}>Select All</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        initialNumToRender={data.length}
        maxToRenderPerBatch={data.length}
        windowSize={10}
      />
      {selectedComplaints.length > 0 && (
        <TouchableOpacity style={styles.deleteButton} onPress={deleteSelectedComplaints}>
          <Text style={styles.deleteButtonText}>Delete Selected Complaints</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const WorkerPage = ({ navigation }) => {
  const [complaintsData, setComplaintsData] = useState([]);
  const [selectedComplaints, setSelectedComplaints] = useState([]);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await fetch('http://192.168.2.253:5000/api/v1/complain/getAll');
        const data = await response.json();
        if (data.success) {
          setComplaintsData(data.complains.map(complaint => ({
            _id: complaint._id,
            floor: complaint.floor,
            exhibit: complaint.exhibit,
            color: getColorForComplaint(complaint.status, complaint.technician),
            image: complaint.image.url,
          })));
        }
      } catch (error) {
        console.error('Error fetching complaints:', error);
      }
    };

    fetchComplaints();
  }, []);

  const handlePress = (id) => {
    setSelectedComplaints((prevSelected) => {
      if (prevSelected.includes(id)) {
        return prevSelected.filter(item => item !== id);
      } else {
        return [...prevSelected, id];
      }
    });
  };

  const handleCancel = () => {
    Alert.alert(
      'Confirmation',
      'Are you sure you want to cancel?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: () => navigation.navigate('Dashboard'),
        },
      ]
    );
  };

  const deleteSelectedComplaints = async () => {
    if (selectedComplaints.length > 0) {
      Alert.alert(
        'Delete Complaints',
        'Are you sure you want to delete the selected complaints?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Delete',
            onPress: async () => {
              try {
                // Make DELETE requests for each selected complaint
                const deleteRequests = selectedComplaints.map(id =>
                  fetch(`http://192.168.2.253:5000/api/v1/complain/${id}`, {
                    method: 'DELETE',
                  })
                    .then(response => {
                      if (!response.ok) {
                        throw new Error(`Failed to delete complaint with ID ${id}`);
                      }
                      return response.json();
                    })
                );

                // Wait for all requests to complete
                await Promise.all(deleteRequests);

                // Update the state to remove deleted complaints
                setComplaintsData(prevData =>
                  prevData.filter(complaint => !selectedComplaints.includes(complaint._id))
                );

                setSelectedComplaints([]);
                alert("Selected complaints deleted successfully");
              } catch (error) {
                console.error('Error deleting complaints:', error);
                alert("Failed to delete selected complaints");
              }
            },
            style: 'destructive',
          },
        ],
        { cancelable: true }
      );
    }
  };

  const selectAllComplaints = () => {
    if (selectedComplaints.length === complaintsData.length) {
      setSelectedComplaints([]);
    } else {
      setSelectedComplaints(complaintsData.map(complaint => complaint._id));
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        handleCancel();
        return true;
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => subscription.remove();
    }, [])
  );

  return (
    <ComplaintsScreen
      data={complaintsData}
      selectedComplaints={selectedComplaints}
      handlePress={handlePress}
      handleCancel={handleCancel}
      deleteSelectedComplaints={deleteSelectedComplaints}
      selectAllComplaints={selectAllComplaints}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#E0F7FA',
  },
  header: {
    marginTop: 70,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    fontSize: 27,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  selectAllButton: {
    marginLeft: 'auto',
    backgroundColor: '#9ad9ea',
    padding: 10,
    borderRadius: 8,
  },
  selectAllButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  list: {
    paddingBottom: 20,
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
  deleteButton: {
    backgroundColor: '#FF5252',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  selectionIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    marginLeft: 'auto',
  },
  selected: {
    backgroundColor: '#FFFFFF',
  },
});

export default WorkerPage;
