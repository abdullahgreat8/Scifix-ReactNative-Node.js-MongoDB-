import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, BackHandler, Alert } from 'react-native';
import { MaterialIcons, AntDesign, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

const Dashboard = () => {
    const navigation = useNavigation();

    useEffect(() => {
        const backAction = () => {
            Alert.alert("Hold on!", "Are you sure you want to exit the app?", [
                {
                    text: "Cancel",
                    onPress: () => null,
                    style: "cancel"
                },
                {
                    text: "YES",
                    onPress: () => BackHandler.exitApp()
                }
            ]);
            return true;
        };

        const backHandler = BackHandler.addEventListener(
            "hardwareBackPress",
            backAction
        );

        return () => backHandler.remove();
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.welcomeText}>Administrator Dashboard</Text>
            <View style={styles.dashboard}>
                <View style={styles.row}>
                    <TouchableOpacity style={styles.iconContainer} onPress={() => navigation.navigate('Adduser')}>
                        <View style={styles.icons}>
                            <AntDesign name="adduser" size={50} color="black" />
                        </View>
                        <Text style={styles.iconLabel}>Add user</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconContainer} onPress={() => navigation.navigate('Removeuser')}>
                        <View style={styles.icons}>
                            <Ionicons name="person-remove-outline" size={50} color="black" />
                        </View>
                        <Text style={styles.iconLabel}>Remove User</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.row}>
                    <TouchableOpacity style={styles.iconContainer} onPress={() => navigation.navigate('AllComplaints')}>
                        <View style={styles.icons}>
                            <MaterialIcons name="assignment" size={50} color="black" />
                        </View>
                        <Text style={styles.iconLabel}>All complaints</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconContainer} onPress={() => navigation.navigate('DeleteComplaints')}>
                        <View style={styles.icons}>
                            <MaterialIcons name="delete" size={50} color="black" />
                        </View>
                        <Text style={styles.iconLabel}>Delete Complaints</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.row}>
                    <TouchableOpacity style={styles.iconContainer} onPress={() => navigation.navigate('AddExhibit')}>
                        <View style={styles.icons}>
                            <MaterialIcons name="add" size={50} color="black" />
                        </View>
                        <Text style={styles.iconLabel}>Add Exhibit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconContainer} onPress={() => navigation.navigate('RemoveExhibit')}>
                        <View style={styles.icons}>
                            <MaterialIcons name="remove" size={50} color="black" />
                        </View>
                        <Text style={styles.iconLabel}>Remove Exhibit</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.row}>
                    <TouchableOpacity style={styles.iconContainer} onPress={() => navigation.navigate('GenerateReport')}>
                        <View style={styles.icons}>
                            <MaterialIcons name="assessment" size={50} color="black" />
                        </View>
                        <Text style={styles.iconLabel}>Generate Report</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#E0F7FA',
        paddingTop: 50,
        alignItems: 'center',
    },
    welcomeText: {
        fontSize: 30,
        marginBottom: 100,
        marginTop: 40,
    },
    dashboard: {
        backgroundColor: '#9ad9ea',
        borderTopLeftRadius: 50,
        borderTopRightRadius: 50,
        width: '100%',
        paddingTop: 50,
        alignItems: 'center',
        height: "100%",
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        marginVertical: 10,
    },
    iconContainer: {
        width: 120,
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10,
    },
    icons: {
        width: 60,
        height: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
    },
    iconLabel: {
        marginTop: 10,
    },
});

export default Dashboard;