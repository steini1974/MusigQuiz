// Im privaten Modus kann der Speicher gesperrt sein. Dann läuft alles weiter, nur ohne Speichern.

export function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Meldet, ob der Browser das Speichern zugelassen hat. */
export function writeStorage(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nichts gespeichert, also auch nichts zu löschen.
  }
}
