import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, BackHandler } from 'react-native';
import { AntDesign } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';

export default function AddUserScreen() {
    const navigation = useNavigation();
    const [name, setName] = useState('');
    const [status, setStatus] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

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

    const handleDone = () => {
        Alert.alert(
            'Confirmation',
            'Are you sure you are done?',
            [
                {
                    text: 'No',
                    style: 'cancel',
                },
                {
                    text: 'Yes',
                    onPress: () => {
                        const userData = { name, status, email, password };

                        fetch('http://192.168.2.253:5000/api/v1/register', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                            },
                            body: JSON.stringify(userData),
                        })
                        .then(response => response.json())
                        .then(data => {
                            if (data.success) {
                                Alert.alert('Success', 'User added successfully.');
                            } else {
                                Alert.alert('Error', data.message);
                            }
                        })
                        .catch(error => {
                            console.error('Error:', error);
                            Alert.alert('Error', 'An error occurred while adding the user.');
                        });
                    },
                },
            ]
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    <AntDesign name="adduser" size={40} color="black" />
                </View>
                <Text style={styles.headerText}>Add User</Text>
            </View>
            <View style={styles.formContainer}>
                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Enter name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="John"
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Enter Status</Text>
                        <Picker
                            selectedValue={status}
                            onValueChange={(itemValue) => setStatus(itemValue)}
                            style={styles.picker}
                        >
                            <Picker.Item label="Select status" value="" />
                            <Picker.Item label="Technician" value="Technician" />
                            <Picker.Item label="Complainer" value="Complainer" />
                        </Picker>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Enter Email</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="abc@example.com"
                            value={email}
                            onChangeText={setEmail}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Enter Password</Text>
                        <TextInput
                            style={styles.input}
                            secureTextEntry
                            placeholder="Password"
                            value={password}
                            onChangeText={setPassword}
                        />
                    </View>
                </View>
                <View style={styles.buttonsContainer}>
                    <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={handleCancel}>
                        <Text style={styles.buttonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.button, styles.doneButton]} onPress={handleDone}>
                        <Text style={styles.buttonText}>Done</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#E0F7FA',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 20,
        height: 150,
        width: '100%',
        backgroundColor: '#E0F7FA',
    },
    headerText: {
        fontSize: 40,
    },
    iconContainer: {
        width: 40,
        height: 40,
        backgroundColor: '#E0F7FA',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 5,
        marginRight: 10,
    },
    formContainer: {
        flex: 1,
        backgroundColor: '#9ad9ea',
        borderRadius: 20,
        padding: 20,
    },
    form: {
        justifyContent: 'center',
    },
    inputContainer: {
        marginVertical: 10,
    },
    inputLabel: {
        fontSize: 16,
        color: 'black',
        marginBottom: 5,
    },
    input: {
        backgroundColor: 'white',
        padding: 10,
        borderRadius: 5,
    },
    picker: {
        backgroundColor: 'white',
        padding: 10,
        borderRadius: 5,
    },
    buttonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    button: {
        padding: 15,
        borderRadius: 5,
        width: '45%',
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#f44336',
    },
    doneButton: {
        backgroundColor: 'green',
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
    },
});
