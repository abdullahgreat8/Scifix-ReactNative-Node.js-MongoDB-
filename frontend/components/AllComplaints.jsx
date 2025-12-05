import React, { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, Animated, Image, TouchableOpacity, FlatList, BackHandler } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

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

const ComplaintItem = ({ floor, location, color, animation, image, createdAt, updatedAt, technicianName, complainerName }) => (
    <TouchableOpacity>
        <Animated.View style={[styles.complaintItem, { backgroundColor: color, opacity: animation }]}>
            <Image source={{ uri: image }} style={styles.complaintImage} />
            <View style={styles.complaintContent}>
                <Text style={styles.complaintText}>{`Floor: ${floor}`}</Text>
                <Text style={styles.complaintText}>{location}</Text>
                <Text style={styles.complaintText}>{`Created: ${new Date(createdAt).toLocaleString()}`}</Text>
                <Text style={styles.complaintText}>{`Updated: ${new Date(updatedAt).toLocaleString()}`}</Text>
                <Text style={styles.complaintText}>{`Technician: ${technicianName || 'N/A'}`}</Text>
                <Text style={styles.complaintText}>{`Complainer: ${complainerName || 'N/A'}`}</Text>
            </View>
        </Animated.View>
    </TouchableOpacity>
);

const ComplaintsScreen = ({ data }) => {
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
            animations.current[index] = new Animated.Value(1); // Set opacity directly for debugging
        }

        return (
            <ComplaintItem
                floor={item.floor}
                location={item.exhibit}
                color={item.color}
                animation={animations.current[index]}
                image={item.image}
                createdAt={item.createdAt}
                updatedAt={item.updatedAt}
                technicianName={item.technicianName}
                complainerName={item.complainerName}
            />
        );
    };

    return (
        <FlatList
            data={data}
            renderItem={renderItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.container}
            initialNumToRender={data.length} // Render all items initially
            maxToRenderPerBatch={data.length} // Render all items in one batch
            windowSize={10} // Set window size to data length
        />
    );
};

const WorkerPage = ({ navigation }) => {
    const [complaintsData, setComplaintsData] = useState([]);

    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                navigation.navigate('Dashboard');
                return true;
            };

            BackHandler.addEventListener('hardwareBackPress', onBackPress);

            return () => {
                BackHandler.removeEventListener('hardwareBackPress', onBackPress);
            };
        }, [navigation])
    );

    useEffect(() => {
        const fetchComplaints = async () => {
            try {
                const response = await fetch('http://192.168.2.253:5000/api/v1/complain/getAllA');
                const data = await response.json();
                if (data.success) {
                    console.log('Fetched complaints:', data.complains); // Log fetched data
                    setComplaintsData(data.complains.map(complaint => ({
                        _id: complaint._id,
                        floor: complaint.floor,
                        exhibit: complaint.exhibit,
                        color: getColorForComplaint(complaint.status, complaint.technician),
                        image: complaint.image.url,
                        createdAt: complaint.createdAt,
                        updatedAt: complaint.updatedAt,
                        technicianName: complaint.technician ? complaint.technician.name : null,
                        complainerName: complaint.complainer ? complaint.complainer.name : null,
                    })));
                }
            } catch (error) {
                console.error('Error fetching complaints:', error);
            }
        };

        fetchComplaints();
    }, []);

    return (
        <View style={{ flex: 1 }}>
            <View style={styles.header}>
                <Icon name="assignment" size={30} color="#000" />
                <Text style={styles.headerText}>All Complaints</Text>
            </View>
            <ComplaintsScreen data={complaintsData} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
    },
    header: {
        marginTop: 70,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        marginLeft: 20,
    },
    headerText: {
        marginLeft: 10,
        fontSize: 30,
        fontWeight: 'bold',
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
