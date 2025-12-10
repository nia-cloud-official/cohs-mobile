import React from "react";
import { View, StyleSheet } from "react-native";
import LottieView from "lottie-react-native";

export default function AnimatedLoader() {
  return (
    <View style={styles.container}>
      <LottieView
        source={require("../assets/loader.json")} // 👈 animation file
        autoPlay
        loop
        style={{ width: 400, height: 400 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff", // match your splash background
  },
});
