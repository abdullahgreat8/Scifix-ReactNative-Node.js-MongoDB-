import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, BackHandler } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const FloorSelection = () => {
    const navigation = useNavigation();

    const handlePress = (floor) => {
        console.log(`Selected floor: ${floor}`);
        // Navigate to FloorDetails and pass the selected floor name
        navigation.navigate('FloorDetails', { floor });
    };

    useEffect(() => {
        const handleBackPress = () => {
            navigation.navigate('Dashboard');
            return true; // Prevent default behavior
        };

        // Add back button event listener
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            handleBackPress
        );

        // Cleanup the event listener
        return () => backHandler.remove();
    }, [navigation]);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.navigate('Dashboard')}>
                    <MaterialIcons name="arrow-back" size={40} color="black" />
                </TouchableOpacity>
                <View style={styles.iconContainer}>
                    <MaterialIcons name="assessment" size={40} color="black" />
                </View>
                <Text style={styles.headerText}>Generate Report</Text>
            </View>
            <View style={styles.floorsContainer}>
                <View style={styles.floorView}>
                    <TouchableOpacity
                        style={[styles.floorButton, { backgroundColor: '#4682B4' }]}
                        onPress={() => handlePress('Ground Floor')}
                    >
                        <Text style={styles.floorText}>Ground Floor</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.floorView}>
                    <TouchableOpacity
                        style={[styles.floorButton, { backgroundColor: '#FF6347' }]}
                        onPress={() => handlePress('1st Floor')}
                    >
                        <Text style={styles.floorText}>1st Floor</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.floorView}>
                    <TouchableOpacity
                        style={[styles.floorButton, { backgroundColor: '#FFA500' }]}
                        onPress={() => handlePress('2nd Floor')}
                    >
                        <Text style={styles.floorText}>2nd Floor</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.floorView}>
                    <TouchableOpacity
                        style={[styles.floorButton, { backgroundColor: '#FFFF00' }]}
                        onPress={() => handlePress('3rd Floor')}
                    >
                        <Text style={styles.floorText}>3rd Floor</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.floorView}>
                    <TouchableOpacity
                        style={[styles.floorButton, { backgroundColor: '#90EE90' }]}
                        onPress={() => handlePress('Garden')}
                    >
                        <Text style={styles.floorText}>Garden</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: '#E0F7FA',
        paddingTop: 50,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#E0F7FA',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
        marginTop: 40,
    },
    headerText: {
        fontSize: 30,
        marginTop: 40,
    },
    floorsContainer: {
        width: '90%',
        backgroundColor: '#9ad9ea',
        borderRadius: 10,
        padding: 10,
        marginTop: 90,
        height: '60%',
    },
    floorView: {
        marginVertical: 5,
        marginBottom: 15,
    },
    floorButton: {
        padding: 20,
        borderRadius: 10,
        alignItems: 'center',
    },
    floorText: {
        fontSize: 18,
        color: 'black',
    },
});

export default FloorSelection;
