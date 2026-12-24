import type { OwnSong } from "@/types";

/** Speicher für eigene Songs im Browser. Nichts davon verlässt das Gerät. */
const DATABASE = "beatrush";
const SONGS = "songs";
const FILES = "files";

function request<T>(source: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    source.onsuccess = () => resolve(source.result);
    source.onerror = () => reject(source.error);
  });
}

function open(): Promise<IDBDatabase> {
  const opening = indexedDB.open(DATABASE, 1);

  opening.onupgradeneeded = () => {
    opening.result.createObjectStore(SONGS, { keyPath: "id" });
    opening.result.createObjectStore(FILES);
  };

  return request(opening);
}

async function write(stores: string[], change: (transaction: IDBTransaction) => void) {
  const database = await open();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(stores, "readwrite");
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
      change(transaction);
    });
  } finally {
    database.close();
  }
}

export async function readSongs(): Promise<OwnSong[]> {
  const database = await open();

  try {
    return await request(database.transaction(SONGS).objectStore(SONGS).getAll());
  } finally {
    database.close();
  }
}

export async function readFile(id: string): Promise<Blob | undefined> {
  const database = await open();

  try {
    return await request(database.transaction(FILES).objectStore(FILES).get(id));
  } finally {
    database.close();
  }
}

/** Mehrere Dateien auf einmal, in der Reihenfolge der `ids`. */
export async function readFiles(ids: readonly string[]): Promise<(Blob | undefined)[]> {
  if (ids.length === 0) return [];

  const database = await open();

  try {
    const files = database.transaction(FILES).objectStore(FILES);
    return await Promise.all(ids.map((id) => request<Blob | undefined>(files.get(id))));
  } finally {
    database.close();
  }
}

export function insertSong(song: OwnSong, file: Blob) {
  return write([SONGS, FILES], (transaction) => {
    transaction.objectStore(SONGS).put(song);
    transaction.objectStore(FILES).put(file, song.id);
  });
}

export function updateSongs(songs: readonly OwnSong[]) {
  return write([SONGS], (transaction) => {
    songs.forEach((song) => transaction.objectStore(SONGS).put(song));
  });
}

export function deleteSong(id: string) {
  return write([SONGS, FILES], (transaction) => {
    transaction.objectStore(SONGS).delete(id);
    transaction.objectStore(FILES).delete(id);
  });
}

export function deleteAllSongs() {
  return write([SONGS, FILES], (transaction) => {
    transaction.objectStore(SONGS).clear();
    transaction.objectStore(FILES).clear();
  });
}
