import { Audio } from "expo-av";

export default class PlayerController {
  sound: Audio.Sound | null = null;
  // currently playing song metadata
  currentSong: any = null;

  async load(source: any) {
    if (this.sound) await this.sound.unloadAsync();
    const { sound } = await Audio.Sound.createAsync(source, { shouldPlay: false });
    this.sound = sound;
    return sound;
  }

  /**
   * Play a song object. The song can contain a `source` or `audio` field which
   * is either a remote uri (string) or a local require(...) (number).
   * This method loads the audio, starts playback and stores the current song
   * so callers (or UI) can read `playerInstance.currentSong` to show the cover.
   */
  async playSong(song: any) {
    if (!song) return;
    this.currentSong = song;

    // Resolve source: accept song.source or song.audio or song.audioUri
    let src: any = song.source ?? song.audio ?? song.audioUri ?? song.sourceUri;
    if (!src) {
      // nothing to play
      return;
    }

    // If source is a string, treat as remote uri
    if (typeof src === "string") src = { uri: src };

    await this.load(src);
    // start playback immediately
    try {
      await this.sound?.playAsync();
    } catch (e) {
      // ignore playback errors but surface to console for debugging
      console.warn("PlayerController.playSong: playAsync failed", e);
    }
  }

  async playPause() {
    if (!this.sound) return;
    const status = await this.sound.getStatusAsync();
    const st: any = status;
    if (st.isLoaded) {
      if (st.isPlaying) await this.sound.pauseAsync();
      else await this.sound.playAsync();
    }
  }

  async skip(seconds: number) {
    if (!this.sound) return;
    const status = await this.sound.getStatusAsync();
    const st: any = status;
    if (st.isLoaded && st.positionMillis) {
      await this.sound.setPositionAsync(st.positionMillis + seconds * 1000);
    }
  }

  async unload() {
    if (this.sound) await this.sound.unloadAsync();
  }
}

// Convenience singleton and helper for easier usage across the app.
export const playerInstance = new PlayerController();
export const playSong = async (song: any) => playerInstance.playSong(song);
