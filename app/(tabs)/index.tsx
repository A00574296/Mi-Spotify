import React, { useEffect } from "react";
import { ScrollView, View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import AlbumCard from "../components/AlbumCard";
import { useRouter } from "expo-router";
import { initDB, getDB } from "../../src/controllers/DBController";

export default function HomeScreen() {
  const router = useRouter();
  
  useEffect(() => {
    (async () => {
      try {
        await initDB();
        const db = await getDB();
        db.transaction((tx: any) => {
          tx.executeSql(
            "SELECT COUNT(*) AS c FROM songs;",
            [],
            (_tx: any, res: any) => {
              console.log("sqlite: songs count:", res.rows._array[0].c);
            },
            (_tx: any, err: any) => {
              console.error("sqlite: count error", err);
              return false;
            }
          );
        });
      } catch (e) {
        console.error("sqlite quick-check error", e);
      }
    })();
  }, []);
  const songs = [
    {
      title: "Manchild",
      artist: "Sabrina Carpenter",
      image: require("../../assets/images/song1.jpeg"),
      audio: require("../../assets/song/song1.mp3"),
    },
    {
      title: "Opalite",
      artist: "Taylor Swift",
      image: require("../../assets/images/song2.jpeg"),
      audio: require("../../assets/song/song2.mp3"),
    },
    {
      title: "All These Thing That I've Done",
      artist: "Killers",
      image: require("../../assets/images/song3.jpeg"),
      audio: require("../../assets/song/song3.mp3"),
    },
    {
      title: "Every Breath You Take",
      artist: "The Police",
      image: require("../../assets/images/song4.jpeg"),
      audio: "https://ejemplo.com/no-existe.mp3"
    },

  ];

  return (
    <>
      <View style={{ padding: 12 }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: "#fff", fontWeight: "600" }}>Volver</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.header}>Recomendados para ti</Text>
        <View style={styles.grid}>
          {songs.map((s, i) => (
            <AlbumCard key={i} song={s} />
          ))}
        </View>
      </ScrollView>
    </>
  );
}

const { width } = Dimensions.get("window");
const cardSize = (width - 60) / 2; 

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 20,
  },
  header: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 15,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  scrollContent: {
    paddingBottom: 40,
  },
});
