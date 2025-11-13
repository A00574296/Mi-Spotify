import React from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { useRouter } from "expo-router";

export default function AlbumCard({ song }: any) {
  const router = useRouter();

  const { width } = Dimensions.get("window");
  const cardSize = (width - 60) / 2; 

  const handlePress = () => {
    router.push({
      pathname: "/view/NowPlaying",
      params: {
        title: song.title,
        artist: song.artist,
        image: song.image,
        
        audio: song.audio ?? song.source,
      },
    });
  };

  return (
    <TouchableOpacity onPress={handlePress} style={[styles.card, { width: cardSize }]}> 
      <Image
        source={typeof song.image === "number" ? song.image : { uri: song.image }}
        style={[styles.image, { width: cardSize, height: cardSize }]}
        resizeMode="cover"
      />
      <View style={styles.meta}>
        <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">{song.title}</Text>
        <Text style={styles.artist} numberOfLines={1} ellipsizeMode="tail">{song.artist}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
  },
  image: {
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#222',
  },
  meta: {
    paddingHorizontal: 2,
  },
  title: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  artist: {
    color: '#999',
    fontSize: 12,
    marginTop: 2,
  },
});
