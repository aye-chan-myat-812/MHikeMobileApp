import { NavigationContainer } from "@react-navigation/native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import Ionicons from "@expo/vector-icons/Ionicons";
import Home from "./screens/Home";
import Add from "./screens/Add";
import { useEffect } from "react";
import { initTable } from "./screens/database";

const Tabs = createBottomTabNavigator();

const App = () => {
  useEffect(() => {
    initTable().catch((error) => console.error("Init failed:", error));
    console.log("Inited table in App!");
  }, []);

  return (
    <NavigationContainer>
      <Tabs.Navigator
        screenOptions={{
          tabBarActiveBackgroundColor: "#ffc02cff",
          tabBarActiveTintColor: "#000000ff",
          tabBarInactiveTintColor: "#db9602ff",
        }}
      >
        <Tabs.Screen
          name="Home"
          component={Home}
          options={{
            tabBarLabel: "HOME",
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons
                name="home-circle"
                size={24}
                color={color}
              />
            ),
          }}
        />

        <Tabs.Screen
          name="Add"
          component={Add}
          options={{
            tabBarLabel: "Add",
            tabBarIcon: ({ color }) => (
              <Ionicons name="add-circle" size={24} color="color" />
            ),
          }}
        />
      </Tabs.Navigator>
    </NavigationContainer>
  );
};

export default App;
