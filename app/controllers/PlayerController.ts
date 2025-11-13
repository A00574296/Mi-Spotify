import { Audio } from "expo-av";

export default class PlayerController {
  sound: Audio.Sound | null = null;
  currentSong: any = null;

  async load(source: any) {
    if (this.sound) await this.sound.unloadAsync();
    const { sound } = await Audio.Sound.createAsync(source, { shouldPlay: false });
    this.sound = sound;
    return sound;
  }

  async playSong(song: any) {
    if (!song) return;
    this.currentSong = song;

    let src: any = song.source ?? song.audio ?? song.audioUri ?? song.sourceUri;
    if (!src) return;
    if (typeof src === "string") src = { uri: src };

    await this.load(src);
    try {
      await this.sound?.playAsync();
    } catch (e) {
      console.warn("PlayerController.playSong: playAsync failed", e);
    }
  }

  async playPause() {
    if (!this.sound) return;
    const status = await this.sound.getStatusAsync();
    if (status.isLoaded) {
      if (status.isPlaying) await this.sound.pauseAsync();
      else await this.sound.playAsync();
    }
  }

  async skip(seconds: number) {
    if (!this.sound) return;
    const status = await this.sound.getStatusAsync();
    if (status.isLoaded && status.positionMillis) {
      await this.sound.setPositionAsync(status.positionMillis + seconds * 1000);
    }
  }

  async unload() {
    if (this.sound) await this.sound.unloadAsync();
  }
}


export const playerInstance = new PlayerController();
export const playSong = async (song: any) => playerInstance.playSong(song);
