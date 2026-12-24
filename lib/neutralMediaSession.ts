/** Sperrbildschirm und Mediensteuerung sollen die Lösung nicht verraten. */
export function setNeutralMediaSession() {
  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: "BeatRush" });
  }
}
