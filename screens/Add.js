import {
  StyleSheet,
  Button,
  TextInput,
  Text,
  View,
  TouchableOpacity,
  Alert,
  Platform,
  ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import { RadioButton } from "react-native-paper";
import { Picker } from "@react-native-picker/picker";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { editHike, insertHike } from "./database";
import { useNavigation, useRoute } from "@react-navigation/native";

const Add = () => {
  // ---------- STATE ----------
  const [name, setHikeName] = useState("");
  const [location, setLocation] = useState("");
  const [length, setLength] = useState("");
  const [parking, setParking] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [duration, setDuration] = useState("");
  const [hikeDate, setHikeDate] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [isShowDate, setIsShowDate] = useState(false);
  const [isShowTime, setIsShowTime] = useState(false);
  const [desc, setDesc] = useState("");
  const [hikeID, setHikeID] = useState(0);

  // ---------- DATE ----------
  const currentDate = new Date();
  const showHikeDatePicker = () => setIsShowDate(true);
  const hideHikeDatePicker = () => setIsShowDate(false);
  const selectHikeDate = (date) => {
    setHikeDate(date.toDateString());
    hideHikeDatePicker();
  };

  // ---------- TIME (fixed) ----------
  const showHikeTimePicker = () => setIsShowTime(true);
  const hideHikeTimePicker = () => setIsShowTime(false);
  const selectStartTime = (time) => {
    // Only keep the time part (HH:MM)
    const hours = time.getHours().toString().padStart(2, "0");
    const minutes = time.getMinutes().toString().padStart(2, "0");
    setStartTime(`${hours}:${minutes}`);
    hideHikeTimePicker();
  };

  const navigation = useNavigation();
  const route = useRoute();
  const mode = route.params?.mode;
  const hike = route.params?.hike;

  useEffect(() => {
    if (mode === "edit" && hike) {
      setHikeName(hike.name);
      setLocation(hike.location);
      setHikeDate(hike.hike_date);
      setStartTime(hike.start_time);
      setDuration(hike.est_duration);
      setParking(hike.parking);
      setDifficulty(hike.difficulty_lvl);
      setLength(hike.length);
      setDesc(hike.description);
      setHikeID(hike.id);
    }
  }, [route.params]);

  // ---------- VALIDATION ----------
  const confirmHikeHandler = () => {
    if (!name) {
      Alert.alert("Empty Hike Name", "Hike Name is required!");
      return;
    }
    if (!location) {
      Alert.alert("Empty Location", "Hike Location is required!");
      return;
    }
    if (!hikeDate) {
      Alert.alert("Empty Date of Hike", "Date of Hike is required!");
      return;
    }
    if (!startTime) {
      Alert.alert("Empty Start Time", "Start Time is required!");
      return;
    }
    if (!duration) {
      Alert.alert(
        "Empty Estimated Duration",
        "Estimated Duration is required!"
      );
      return;
    }
    if (!parking) {
      Alert.alert(
        "Parking not selected",
        "Please select Parking Availability!"
      );
      return;
    }
    if (!difficulty) {
      Alert.alert(
        "Difficulty not selected",
        "Please select Level of Difficulty!"
      );
      return;
    }
    if (!length) {
      Alert.alert("Length missing", "Please enter Length of Hike!");
      return;
    }
    const message = `
Are you sure to proceed the process? \n

Name: ${name} \n
Location: ${location} \n
Date: ${hikeDate} \n
Start Time: ${startTime} \n
Estimated Duration: ${duration} \n
Parking Availability: ${parking} \n
Difficulty Level: ${difficulty} \n
Length: ${length} km
${desc ? `\nDescription: ${desc}` : ""}
  `.trim();

    Alert.alert(
      "Confirm Hike",
      message,
      [
        {
          text: "No",
          style: "cancel",
          onPress: () => console.log("Hike addition cancelled"),
        },
        {
          text: "Yes",
          onPress: saveHandler,
        },
      ],
      { cancelable: true }
    );
  };

  const saveHandler = async () => {
    console.log("Edit ID", hikeID);
    console.log("Save Handler", name, parking, difficulty, hikeDate);
    if (hikeID == 0) {
      await insertHike(
        name,
        location,
        hikeDate,
        startTime,
        duration,
        parking,
        difficulty,
        length,
        desc
      );

      Alert.alert("Success Entry", "Successfully Added Hike");
      clearHandler();
    } else {
      await editHike(
        hikeID,
        name,
        location,
        hikeDate,
        startTime,
        duration,
        parking,
        difficulty,
        length,
        desc
      );

      Alert.alert("Success Update", "Successfully Updated Hike");
      clearHandler();
      navigation.navigate("Home");
    }
  };

  const clearHandler = () => {
    setHikeName("");
    setLocation("");
    setHikeDate(null);
    setStartTime(null);
    setIsShowDate(false);
    setIsShowTime(false);
    setDuration("");
    setParking("");
    setDifficulty("");
    setLength("");
    setDesc("");
  };

  // ---------- UI ----------
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContentView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>
                {hikeID == 0 ? "Add New Hike" : "Update Hike"}
              </Text>
            </View>

            {/* ---- Name ---- */}
            <Text style={styles.label}>Name of Hike</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Hike Name..."
              placeholderTextColor="#999"
              value={name}
              onChangeText={setHikeName}
            />

            {/* ---- Location ---- */}
            <Text style={styles.label}>Location of Hike</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Hike Location..."
              placeholderTextColor="#999"
              value={location}
              onChangeText={setLocation}
            />

            {/* ---- Date ---- */}
            <Text style={styles.label}>Date of Hike</Text>
            <TouchableOpacity
              style={styles.pickerBtn}
              onPress={showHikeDatePicker}
            >
              <Text style={styles.pickerBtnHint}>
                {hikeDate ? hikeDate : "Tap to choose date"}
              </Text>
            </TouchableOpacity>
            <DateTimePickerModal
              isVisible={isShowDate}
              mode="date"
              minimumDate={currentDate}
              onConfirm={selectHikeDate}
              onCancel={hideHikeDatePicker}
            />

            {/* ---- Time ---- */}
            <Text style={styles.label}>Start Time</Text>
            <TouchableOpacity
              style={styles.pickerBtn}
              onPress={showHikeTimePicker}
            >
              <Text style={styles.pickerBtnHint}>
                {startTime ? startTime : "Tap to choose time"}
              </Text>
            </TouchableOpacity>
            <DateTimePickerModal
              isVisible={isShowTime}
              mode="time"
              onConfirm={selectStartTime}
              onCancel={hideHikeTimePicker}
            />

            {/* ---- Duration ---- */}
            <Text style={styles.label}>Estimated Duration</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={duration}
                onValueChange={setDuration}
                style={styles.picker}
              >
                <Picker.Item label="Select duration…" value="" />
                <Picker.Item label="Short (1-2 h)" value="Short (1-2 hours)" />
                <Picker.Item
                  label="Medium (3-5 h)"
                  value="Medium (3-5 hours)"
                />
                <Picker.Item label="Long (6-8 h)" value="Long (6-8 hours)" />
                <Picker.Item
                  label="Full Day (9+ h)"
                  value="Full Day (9+ hours)"
                />
                <Picker.Item
                  label="Multi-Day (2+ days)"
                  value="Multi-Day (2+ days)"
                />
              </Picker>
            </View>

            {/* ---- Parking ---- */}
            <Text style={styles.label}>Parking Available</Text>
            <RadioButton.Group onValueChange={setParking} value={parking}>
              <View style={styles.radioRow}>
                <RadioButton.Item label="Yes" value="Yes" />
                <RadioButton.Item label="No" value="No" />
              </View>
            </RadioButton.Group>

            {/* ---- Difficulty ---- */}
            <Text style={styles.label}>Level of Difficulty</Text>
            <RadioButton.Group onValueChange={setDifficulty} value={difficulty}>
              <View style={styles.radioRow}>
                <RadioButton.Item label="High" value="High" />
                <RadioButton.Item label="Medium" value="Medium" />
                <RadioButton.Item label="Low" value="Low" />
              </View>
            </RadioButton.Group>

            {/* ---- Length ---- */}
            <Text style={styles.label}>Length of Hike (km)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 12.5"
              placeholderTextColor="#999"
              keyboardType="numeric"
              value={length}
              onChangeText={setLength}
            />

            {/* ---- Description ---- */}
            <Text style={styles.label}>Description (optional)</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Write a short description..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              maxLength={200}
              value={desc}
              onChangeText={setDesc}
            />

            {/* ---- Save Button ---- */}
            <View style={styles.saveBtnWrapper}>
              <Button title="CLEAR" color="#ffc02cff" onPress={clearHandler} />
              <Button
                title="Submit"
                color="#ffc02cff"
                onPress={confirmHikeHandler}
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

/* ============================= STYLES ============================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f4f8",
  },
  scrollContentView: {
    paddingVertical: 20,
    alignItems: "center",
  },
  card: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  header: {
    backgroundColor: "#ffc02cff",
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
  },
  label: {
    marginTop: 16,
    marginBottom: 8,
    fontWeight: "600",
    color: "#757575ff",
    fontSize: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fafafa",
    fontSize: 16,
  },
  pickerBtn: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#fafafa",
  },
  pickerBtnHint: {
    color: "#333",
    fontSize: 16,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#fafafa",
  },
  picker: {
    height: 50,
  },
  radioRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 4,
  },
  radioItem: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  radioLabel: {
    marginLeft: 8,
    fontSize: 15,
    color: "#333",
  },
  textArea: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fafafa",
    textAlignVertical: "top",
    fontSize: 16,
    minHeight: 80,
  },
  saveBtnWrapper: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 28,
    marginBottom: 10,
  },
});
export default Add;
