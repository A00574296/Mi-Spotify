import Slider from "@react-native-community/slider";
import { Audio } from "expo-av";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function NowPlaying({ song }: any) {
  const params = useLocalSearchParams();
  const router = useRouter();
  const soundRef = useRef<Audio.Sound | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  
  const title = params.title || "Sin título";
  const artist = params.artist || "Desconocido";
  
  
  const rawAudio = song?.source ?? song?.audio ?? params.audio;

  
  
  const rawImage = song?.image ?? (params.image as string | number | undefined);

  
  const localSongs: Record<string, any> = {
    song1: require("../../assets/song/song1.mp3"),
    song2: require("../../assets/song/song2.mp3"),
  };

  const localImages: Record<string, any> = {
    song1: require("../../assets/images/song1.jpeg"),
    song2: require("../../assets/images/song2.jpeg"),
  };

  
  
  
  
  
  
  let source: any;
  if (typeof rawAudio === "number") {
    
    source = rawAudio;
  } else if (typeof rawAudio === "string") {
    const numericOnly = /^\d+$/; 
    if (numericOnly.test(rawAudio)) {
      
      source = Number(rawAudio);
    } else {
      
      const isUri = /^(https?:\/\/|file:|data:)/i.test(rawAudio) || rawAudio.includes("/");
      if (isUri) source = { uri: rawAudio };
      else source = localSongs[rawAudio] || localSongs.song1;
    }
  } else {
    source = localSongs.song1;
  }

  
  
  let coverImage: any;
  const numericOnly = /^\d+$/;
  if (typeof rawImage === "number") {
    coverImage = rawImage;
  } else if (typeof rawImage === "string" && rawImage.length > 0) {
    if (numericOnly.test(rawImage)) {
      
      coverImage = Number(rawImage);
    } else {
      const isUri = /^(https?:\/\/|file:|data:)/i.test(rawImage) || rawImage.includes("/");
      if (isUri) {
        coverImage = { uri: rawImage };
      } else if (localImages[rawImage]) {
        coverImage = localImages[rawImage];
      } else {
        coverImage = localImages.song1;
      }
    }
  } else {
    coverImage = localImages.song1;
  }

  useEffect(() => {
    let sound: Audio.Sound | null = null;

    (async () => {
      try {
        const { sound: newSound } = await Audio.Sound.createAsync(source);
        sound = newSound;
        soundRef.current = newSound;

        sound.setOnPlaybackStatusUpdate((status) => {
          if ((status as any).isLoaded) {
            const s = status as any;
            setPosition(s.positionMillis);
            setDuration(s.durationMillis);
            setIsPlaying(s.isPlaying);
          }
        });

        await sound.playAsync();
      } catch (error) {
        console.error("Error al reproducir audio:", error);
        
        try {
          
          
          
          try {
            
            const rn = require("react-native");
            if (!rn || (rn.Platform && rn.Platform.OS === "web")) {
              
            } else {
              
              const Sentry = require("@sentry/react-native");
              if (Sentry && typeof Sentry.captureException === "function") {
                Sentry.captureException(error);
              }
            }
          } catch (sentryErr) {
            
            console.warn("Sentry.captureException failed:", sentryErr);
          }
        } catch (e) {
          
        }
        router.replace("/(tabs)/failed");
      }
    })();

    return () => {
      if (sound) sound.unloadAsync();
    };
  }, [rawAudio]);

  const togglePlay = async () => {
    const s = soundRef.current;
    if (!s) return;
    const status = await s.getStatusAsync();
    if ((status as any).isPlaying) await s.pauseAsync();
    else await s.playAsync();
  };

  const skip = async (seconds: number) => {
    const s = soundRef.current;
    if (!s) return;
    const status = await s.getStatusAsync();
    const newPos = (status as any).positionMillis + seconds * 1000;
    await s.setPositionAsync(Math.max(0, newPos));
  };

  const format = (ms: number) => {
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <View style={styles.container}>
      
      <Image source={coverImage} style={styles.cover} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.artist}>{artist}</Text>

      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={duration}
        value={position}
        onSlidingComplete={(v) => soundRef.current?.setPositionAsync(v)}
        minimumTrackTintColor="#1DB954"
        maximumTrackTintColor="#ccc"
      />

      <View style={styles.timeRow}>
        <Text style={styles.time}>{format(position)}</Text>
        <Text style={styles.time}>{format(duration)}</Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity onPress={() => skip(-10)}>
          <Text style={styles.control}>⏮️</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={togglePlay} style={styles.playButton}>
          <Text style={styles.playText}>{isPlaying ? "⏸" : "▶️"}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => skip(10)}>
          <Text style={styles.control}>⏭️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  cover: { width: 320, height: 320, borderRadius: 12, marginBottom: 20 },
  title: { color: "#fff", fontSize: 22, fontWeight: "700" },
  artist: { color: "#bbb", marginTop: 6, marginBottom: 12 },
  slider: { width: "100%", marginTop: 12 },
  timeRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  time: { color: "#ccc", fontSize: 12 },
  controls: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "60%",
    marginTop: 24,
  },
  control: { fontSize: 28, color: "#fff" },
  playButton: { backgroundColor: "#f0dee2ff", padding: 18, borderRadius: 50 },
  playText: { fontSize: 24, color: "#000", fontWeight: "700" },
});
