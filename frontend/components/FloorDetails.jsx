import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, BackHandler } from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';

const FloorDetails = ({ route }) => {
    const { floor } = route.params;
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigation = useNavigation();

    useEffect(() => {
        const fetchRecentComplaints = async () => {
            try {
                const response = await axios.get('http://192.168.2.253:5000/api/v1/complaints/recent');
                const data = response.data.data;
                const floorDetails = data.filter(item => item.floor === floor);
                
                // Sort the complaints by total complaints in descending order
                floorDetails.sort((a, b) => b.count - a.count);

                setDetails(floorDetails);
                setLoading(false);
            } catch (error) {
                console.error("Error fetching recent complaints:", error);
                setLoading(false);
            }
        };

        fetchRecentComplaints();

        // Function to handle back button press
        const backAction = () => {
            navigation.navigate('GenerateReport');
            return true; // Prevent default back action
        };

        // Add event listener for back button
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            backAction
        );

        // Cleanup function to remove the event listener
        return () => backHandler.remove();
    }, [floor, navigation]);

    if (loading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color="#0000ff" />
            </View>
        );
    }

    if (!details || details.length === 0) {
        return (
            <View style={styles.container}>
                <Text style={styles.noDataText}>No data available for this floor.</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.floorTitle}>{floor}</Text>
            <ScrollView style={styles.scrollView}>
                {details.map((exhibit, index) => (
                    <View key={index} style={styles.exhibitBox}>
                        <Text style={styles.exhibitText}>Exhibit: {exhibit.exhibit}</Text>
                        <Text style={styles.exhibitText}>Total Complaints: {exhibit.count}</Text>
                        <Text style={styles.exhibitText}>
                            Average Response Time: {exhibit.averageResponseTime.toFixed(2)} {exhibit.averageResponseTimeUnit}
                        </Text>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#E0F7FA',  // Light blue background
    },
    floorTitle: {
        fontSize: 30,
        fontWeight: 'bold',
        marginBottom: 10,
        marginTop: 50,
    },
    scrollView: {
        marginTop: 10,
    },
    exhibitBox: {
        backgroundColor: '#9ad9ea',  // Lighter coral background
        borderRadius: 8,
        padding: 20,
        marginBottom: 10,
    },
    exhibitText: {
        fontSize: 16,
        color: 'black',
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    noDataText: {
        fontSize: 18,
        color: 'black',
        textAlign: 'center',
    },
});

export default FloorDetails;
