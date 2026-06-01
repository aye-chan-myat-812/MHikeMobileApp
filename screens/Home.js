// Home.js
import {
  FlatList,
  Text,
  View,
  Button,
  Alert,
  StyleSheet,
  TouchableOpacity,
  Platform,
  TextInput,
} from "react-native";
import { useState, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { deleteHike, getAllHikes } from "./database";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AntDesign from "@expo/vector-icons/AntDesign";
import Feather from "@expo/vector-icons/Feather";

const Home = () => {
  const navigation = useNavigation();
  const [hikeShowList, setHikeShowList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const focus = navigation.addListener("focus", showAllHikeLists);
    return focus;
  }, [navigation]);

  const showAllHikeLists = async () => {
    const hikes = await getAllHikes();
    setHikeShowList(hikes);
  };

  // Filter hikes based on search query
  const filteredHikes = hikeShowList.filter((hike) =>
    hike.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const deleteHandler = (id) => {
    Alert.alert(
      "Delete Confirmation",
      "Are you sure you want to delete this hike?",
      [
        { text: "NO", style: "cancel" },
        {
          text: "YES",
          style: "destructive",
          onPress: async () => {
            await deleteHike(id);
            Alert.alert("Deleted", "Hike deleted successfully");
            await showAllHikeLists();
          },
        },
      ]
    );
  };

  const deleteAllHikes = () => {
    if (hikeShowList.length === 0) {
      Alert.alert("No Hikes", "There are no hikes to delete.");
      return;
    }

    Alert.alert(
      "Delete All Hikes",
      `Are you sure you want to delete all ${hikeShowList.length} hike(s)? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete All",
          style: "destructive",
          onPress: async () => {
            const db = await import("./database");
            const database = await db.initDB();
            await database.execAsync("DELETE FROM hikes");
            Alert.alert("Success", "All hikes have been deleted.");
            await showAllHikeLists();
          },
        },
      ]
    );
  };

  const editHandler = (hike) => {
    navigation.navigate("Add", { mode: "edit", hike: hike });
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.hikeName}>{item.name}</Text>

      <View style={styles.rowDetail}>
        <Text style={styles.labelDetail}>Location:</Text>
        <Text style={styles.value}>{item.location}</Text>
      </View>
      <View style={styles.rowDetail}>
        <Text style={styles.labelDetail}>Date:</Text>
        <Text style={styles.value}>{item.hike_date}</Text>
      </View>
      <View style={styles.rowDetail}>
        <Text style={styles.labelDetail}>Start Time:</Text>
        <Text style={styles.value}>{item.start_time}</Text>
      </View>
      <View style={styles.rowDetail}>
        <Text style={styles.labelDetail}>Duration:</Text>
        <Text style={styles.value}>{item.est_duration}</Text>
      </View>
      <View style={styles.rowDetail}>
        <Text style={styles.labelDetail}>Parking:</Text>
        <Text style={styles.value}>{item.parking}</Text>
      </View>
      <View style={styles.rowDetail}>
        <Text style={styles.labelDetail}>Difficulty:</Text>
        <Text style={styles.value}>{item.difficulty_lvl}</Text>
      </View>
      <View style={styles.rowDetail}>
        <Text style={styles.labelDetail}>Length:</Text>
        <Text style={styles.value}>{item.length} km</Text>
      </View>
      {item.description ? (
        <View style={styles.rowDetail}>
          <Text style={styles.labelDetail}>Description:</Text>
          <Text style={styles.value}>{item.description}</Text>
        </View>
      ) : null}

      <View style={styles.btnRow}>
        <TouchableOpacity
          style={[styles.btnAction, styles.editBtn]}
          onPress={() => editHandler(item)}
        >
          <MaterialIcons name="edit" size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.btnAction, styles.deleteBtn]}
          onPress={() => deleteHandler(item.id)}
        >
          <AntDesign name="delete" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hike List</Text>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Feather
          name="search"
          size={20}
          color="#888"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search hikes by name..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          clearButtonMode="while-editing"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Feather
              name="x-circle"
              size={20}
              color="#888"
              style={styles.clearIcon}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Delete All Button */}
      {hikeShowList.length > 0 && (
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.deleteAllBtn}
            onPress={deleteAllHikes}
          >
            <AntDesign name="delete" size={18} color="white" />
            <Text style={styles.deleteAllText}>Delete All Hikes</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Hike List */}
      {filteredHikes.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {searchQuery
              ? `No hikes found for "${searchQuery}"`
              : "No hikes added yet. Tap + to add one!"}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredHikes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

/* ============================= STYLES ============================= */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f7fa",
    paddingTop: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#2c3e50",
    textAlign: "center",
    marginBottom: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    paddingHorizontal: 12,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
      },
      android: { elevation: 3 },
    }),
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333",
  },
  clearIcon: {
    padding: 4,
  },
  headerActions: {
    paddingHorizontal: 16,
    marginBottom: 12,
    alignItems: "flex-end",
  },
  deleteAllBtn: {
    flexDirection: "row",
    backgroundColor: "#e74c3c",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  deleteAllText: {
    color: "white",
    fontWeight: "600",
    marginLeft: 6,
    fontSize: 14,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 18,
    marginVertical: 8,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  hikeName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 12,
  },
  rowDetail: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  labelDetail: {
    fontSize: 15,
    color: "#7f8c8d",
    fontWeight: "600",
    flex: 1,
  },
  value: {
    fontSize: 15,
    color: "#2c3e50",
    flex: 2,
    textAlign: "right",
  },
  btnRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  btnAction: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 6,
  },
  editBtn: {
    backgroundColor: "#1791d2ff",
  },
  deleteBtn: {
    backgroundColor: "#e74c3c",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 18,
    color: "#7f8c8d",
    textAlign: "center",
    paddingHorizontal: 40,
  },
});

export default Home;
