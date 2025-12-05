import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, Alert,BackHandler } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

export default function RemoveUser() {
    const navigation = useNavigation();
    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');

    const handleRemove = () => {
        fetch('http://192.168.2.253:5000/api/v1/register', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                setEmailError('');
                Alert.alert('Success', 'User removed successfully.');
            } else {
                setEmailError(data.message || 'Email does not exist');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            setEmailError('An error occurred while removing the user.');
        });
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
    const handleCancel = () => {
        navigation.navigate('Dashboard');
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    <Ionicons name="person-remove-outline" size={40} color="black" />
                </View>
                <Text style={styles.headerText}>Remove User</Text>
            </View>
            <View style={styles.card}>
                <Text style={styles.label}>Enter Email</Text>
                <TextInput
                    style={styles.input}
                    onChangeText={setEmail}
                    value={email}
                    placeholder="abc@example.com"
                    keyboardType="email-address"
                />
                {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity style={styles.cancelButton}  onPress={() =>navigation.navigate('Dashboard')}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.removeButton} onPress={handleRemove}>
                        <Text style={styles.removeButtonText}>Remove</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#E0F7FA',
        alignItems: 'center',
        justifyContent: 'center',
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
    iconContainer: {
        width: 40,
        height: 40,
        display: "flex",
        backgroundColor: '#E0F7FA',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 5,
        marginRight: 10,
    },
    headerText: {
        fontSize: 35,
    },
    card: {
        width: '80%',
        backgroundColor: '#9ad9ea',
        borderRadius: 10,
        padding: 20,
        alignItems: 'center',
    },
    label: {
        fontSize: 18,
        marginBottom: 10,
    },
    input: {
        width: '100%',
        height: 40,
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 10,
        marginBottom: 10,
        backgroundColor: '#fff',
    },
    errorText: {
        color: 'red',
        marginBottom: 10,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    cancelButton: {
        backgroundColor: '#d64545',
        borderRadius: 5,
        paddingVertical: 10,
        paddingHorizontal: 20,
    },
    cancelButtonText: {
        color: '#fff',
        fontSize: 16,
    },
    removeButton: {
        backgroundColor: '#00e0a8',
        borderRadius: 5,
        paddingVertical: 10,
        paddingHorizontal: 20,
    },
    removeButtonText: {
        color: '#fff',
        fontSize: 16,
    },
});
