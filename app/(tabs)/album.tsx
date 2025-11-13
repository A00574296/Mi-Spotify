import { Audio } from 'expo-av';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AlbumScreen() {
  const { title, artist, image } = useLocalSearchParams();
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  async function playSound() {
    const { sound } = await Audio.Sound.createAsync(require('../../assets/song/song1.mp3'));
    setSound(sound);
    await sound.playAsync();
  }

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  return (
    <View style={styles.container}>
      <Image source={image as any} style={styles.image} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.artist}>{artist}</Text>
      <Text style={styles.desc}>Aquí podrías mostrar la lista de canciones, detalles del álbum o botones de reproducción 🎶</Text>
      <TouchableOpacity onPress={playSound} style={styles.playButton}>
        <Text style={styles.playText}>▶ Reproducir</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  image: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
  },
  artist: {
    fontSize: 18,
    color: '#aaa',
  },
  desc: {
    color: '#ccc',
    textAlign: 'center',
    marginTop: 10,
  },
  playButton: {
    backgroundColor: '#1DB954',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    marginTop: 20,
  },
  playText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
