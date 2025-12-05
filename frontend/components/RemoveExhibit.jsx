import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, FlatList, TouchableWithoutFeedback, Alert, BackHandler, ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

export default function RemoveUser() {
    const navigation = useNavigation();
    const [exhibitName, setExhibitName] = useState('');
    const [nameError, setNameError] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [allExhibits, setAllExhibits] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);

    useEffect(() => {
        const fetchExhibitNames = async () => {
            setLoading(true);
            try {
                const response = await fetch('http://192.168.2.253:5000/api/v1/exhibit/getAll');
                const data = await response.json();
                if (data.success) {
                    setAllExhibits(data.exhibitNames);
                }
            } catch (error) {
                console.error('Error fetching exhibit names:', error);
            }
            setLoading(false);
        };

        fetchExhibitNames();
    }, []);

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

    const handleRemove = async () => {
        if (!allExhibits.includes(exhibitName)) {
            setNameError('Exhibit does not exist');
        } else {
            setNameError('');
            Alert.alert(
                'Confirmation',
                'Are you sure you want to remove this exhibit?',
                [
                    { text: 'No', style: 'cancel' },
                    { text: 'Yes', onPress: async () => {
                        setIsRemoving(true);
                        try {
                            const response = await fetch('http://192.168.2.253:5000/api/v1/exhibit/remove', {
                                method: 'DELETE',
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({ name: exhibitName }),
                            });
                            const data = await response.json();
                            setIsRemoving(false);
                            if (data.success) {
                                Alert.alert('Success', 'Exhibit removed successfully.');
                                setAllExhibits(allExhibits.filter(exhibit => exhibit !== exhibitName));
                                setExhibitName('');
                                setSuggestions([]);
                            } else {
                                Alert.alert('Error', data.message);
                            }
                        } catch (error) {
                            console.error('Error:', error);
                            setIsRemoving(false);
                            Alert.alert('Error', 'An error occurred while removing the exhibit.');
                        }
                    }},
                ]
            );
        }
    };

    const handleChange = (text) => {
        setExhibitName(text);
        if (text.length > 0) {
            const filteredSuggestions = allExhibits.filter(exhibit =>
                exhibit.toLowerCase().includes(text.toLowerCase())
            );
            setSuggestions(filteredSuggestions);
        } else {
            setSuggestions([]);
        }
    };

    const handleSelectSuggestion = (suggestion) => {
        setExhibitName(suggestion);
        setSuggestions([]);
    };

    const handleCancel = () => {
        navigation.navigate('Dashboard');
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.iconContainer}>
                    <MaterialIcons name="remove" size={50} color="black" />
                </View>
                <Text style={styles.headerText}>Remove Exhibit</Text>
            </View>
            <View style={styles.card}>
                <Text style={styles.label}>Enter Exhibit Name</Text>
                <TextInput
                    style={styles.input}
                    onChangeText={handleChange}
                    value={exhibitName}
                    placeholder="Exhibit Name"
                />
                <FlatList
                    data={suggestions}
                    renderItem={({ item }) => (
                        <TouchableWithoutFeedback onPress={() => handleSelectSuggestion(item)}>
                            <View style={styles.suggestionItem}>
                                <Text>{item}</Text>
                            </View>
                        </TouchableWithoutFeedback>
                    )}
                    keyExtractor={(item) => item}
                    style={styles.suggestionList}
                />
                {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
                <View style={styles.buttonContainer}>
                    <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.removeButton} onPress={handleRemove} disabled={isRemoving}>
                        {isRemoving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.removeButtonText}>Remove</Text>}
                    </TouchableOpacity>
                </View>
            </View>
            {loading && <ActivityIndicator size="large" color="#0000ff" />}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#E0F7FA',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'flex-end',
        marginTop: 20,
        marginBottom: 80,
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
        justifyContent: "space-between",
        position: "relative",
        height: 230,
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
    suggestionList: {
        position: "absolute",
        width: '100%',
        maxHeight: 110,
        backgroundColor: '#fff',
        borderRadius: 5,
        marginBottom: 10,
        top: 120,
        zIndex: 1,
    },
    suggestionItem: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#ccc',
    },
    buttonContainer: {
        marginTop: 20,
        display: "flex",
        flexDirection: "row",
        justifyContent: 'center',
        alignItems: "center",
        width: '100%',
        gap: 10,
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
