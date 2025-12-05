import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Image, TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from "axios";

const HomePage = () => {
  const [floor, setFloor] = useState("");
  const [exhibit, setExhibit] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [exhibitData, setExhibitData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchExhibitNames = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('http://192.168.2.253:5000/api/v1/exhibit/getAll');
        const data = await response.json();
        if (data.success) {
          setExhibitData(data.exhibitNames);
        }
      } catch (error) {
        console.error('Error fetching exhibit names:', error);
      }
      setIsLoading(false);
    };

    fetchExhibitNames();
  }, []);

  useEffect(() => {
    console.log("Image URI:", image);
  }, [image]);

  const pickImage = async () => {
    const { status } = await ImagePicker.getCameraPermissionsAsync();
    
    if (status !== 'granted') {
      const { status: newStatus } = await ImagePicker.requestCameraPermissionsAsync();
      
      if (newStatus !== 'granted') {
        Alert.alert(
          "Permission Denied",
          "Camera access is required to take photos. Please allow camera access in your device settings."
        );
        return;
      }
    }
  
    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: false,
      quality: 1,
    });
  
    console.log("Image Picker Result:", result);
  
    if (!result.canceled) {
      const compressedImage = await ImageManipulator.manipulateAsync(
        result.assets[0].uri,
        [{ resize: { width: 800 } }], 
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      setImage(compressedImage.uri);
    }
  };

  const handleSubmit = async () => {
    const userString = await AsyncStorage.getItem("user");
    const user = JSON.parse(userString);
    console.log("User Object:", user);
  
    if (image === null || floor === "" || exhibit === "" || description==="") {
      alert("Image, floor, exhibit, and description fields are mandatory. Please fill them.");
      return;
    }
    setIsLoading(true);
    if (user) {
      const formData = new FormData();
      formData.append("floor", floor);
      formData.append("exhibit", exhibit);
      formData.append("description", description);
      formData.append("image", {
        uri: image,
        type: "image/jpeg",
        name: "complaint.jpg",
      });
      formData.append("complainer", JSON.stringify(user));
  
      try {
        const response = await axios.post(
          "http://192.168.2.253:5000/api/v1/complain/upload",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
  
        if (response.data.success) {
          Alert.alert("Success", "Complaint Submitted");
          setFloor("");
          setExhibit("");
          setDescription("");
          setImage(null);
        } else {
          Alert.alert("Error", "Failed to submit complaint");
        }
      } catch (error) {
        console.error(error);
        Alert.alert("Error", "An error occurred while submitting the complaint");
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleExhibitChange = (text) => {
    setExhibit(text);
    if (text.length > 0) {
      const filteredSuggestions = exhibitData.filter((item) =>
        item.toLowerCase().includes(text.toLowerCase())
      );
      setSuggestions(filteredSuggestions);
    } else {
      setSuggestions([]);
    }
  };

  const handleSuggestionPress = (suggestion) => {
    setExhibit(suggestion);
    setSuggestions([]);
  };

  const floors = [
    { label: "Ground", value: "Ground Floor" },
    { label: "1st", value: "1st Floor" },
    { label: "2nd", value: "2nd Floor" },
    { label: "3rd", value: "3rd Floor" },
    { label: "Garden", value: "Garden" },
  ];

  const renderContent = () => (
    <View style={styles.contentContainer}>
      <Text style={styles.title}>Register a Complaint</Text>
      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <Text>Upload the Image</Text>
        )}
      </TouchableOpacity>

      <View style={styles.floorContainer}>
        {floors.map((item) => (
          <TouchableOpacity
            key={item.value}
            style={[
              styles.floorButton,
              floor === item.value && styles.selectedFloorButton,
            ]}
            onPress={() => setFloor(item.value)}
          >
            <Text style={styles.floorButtonText}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.exhibitInputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Exhibit"
          value={exhibit}
          onChangeText={handleExhibitChange}
        />
        {suggestions.length > 0 && (
          <FlatList
            data={suggestions}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => handleSuggestionPress(item)}>
                <Text style={styles.suggestionText}>{item}</Text>
              </TouchableOpacity>
            )}
            style={styles.suggestionContainer}
          />
        )}
      </View>

      <TextInput
        style={styles.textArea}
        placeholder="Description"
        value={description}
        onChangeText={setDescription}
        multiline={true}
        numberOfLines={4}
      />
      <TouchableOpacity
        style={styles.submitButton}
        onPress={handleSubmit}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? "Submitting..." : "Submit"}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <FlatList
      data={[""]}
      renderItem={renderContent}
      keyExtractor={(_, index) => index.toString()}
      contentContainerStyle={styles.container}
      ListHeaderComponent={
        isLoading ? <ActivityIndicator size="large" color="#00bbf2" /> : null
      }
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#e0f7fa",
    padding: 20,
    justifyContent: "center",
  },
  contentContainer: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  imagePicker: {
    width: "100%",
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    borderColor: "black",
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 20,
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 10,
  },
  floorContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  floorButton: {
    padding: 14,
    borderColor: "black",
    borderWidth: 1,
    borderRadius: 10,
  },
  selectedFloorButton: {
    backgroundColor: "#00bbf2",
  },
  floorButtonText: {
    color: "black",
  },
  exhibitInputContainer: {
    position: "relative",
  },
  input: {
    height: 40,
    borderColor: "black",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 20,
  },
  suggestionContainer: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderColor: "black",
    borderWidth: 1,
    borderRadius: 10,
    zIndex: 1,
  },
  suggestionText: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  textArea: {
    height: 100,
    borderColor: "black",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 20,
  },
  submitButton: {
    width: "50%",
    height: 50,
    backgroundColor: "#00bbf2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    marginLeft: 85,
    marginTop: 15,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
});

export default HomePage;
