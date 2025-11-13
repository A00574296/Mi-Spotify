import { Platform } from "react-native";

// Normalize module shape and provide a consistent API surface. Some builds
// export `openDatabaseAsync` (newer API) while others export `openDatabase`.
// We prefer `openDatabaseAsync` when available, and fall back to wrapping
// `openDatabase` in a Promise so callers can always `await` the result.
function getSQLiteModule(): any {
  // If running on web, do not attempt to load native sqlite. Return a safe
  // no-op stub and log an informational message so web builds don't error.
  if (Platform.OS === "web") {
    const stubDB = {
      transaction: (cb: any) => {
        const tx = {
          executeSql: (_sql: string, _args?: any[], success?: any) => {
            if (typeof success === "function") success(tx, { rows: { length: 0, _array: [] } });
          },
        };
        if (typeof cb === "function") cb(tx);
      },
    };

    const stubModule = {
      openDatabase: () => stubDB,
      openDatabaseAsync: async () => stubDB,
    };
    console.info("[sqlite] running on web — sqlite disabled, using stub (no-op)");
    return stubModule;
  }

  // Not web: try to require the native module at runtime (Android/iOS / Expo Go)
  let mod: any = null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    mod = require("expo-sqlite");
  } catch (e) {
    console.warn("[sqlite] expo-sqlite require() failed — falling back to stub");
  }

  const impl = mod && (mod.default ?? mod);

  // If only openDatabase exists, add a Promise-wrapped openDatabaseAsync for parity
  if (impl && typeof impl.openDatabase === "function" && typeof impl.openDatabaseAsync !== "function") {
    impl.openDatabaseAsync = (name: string) => Promise.resolve(impl.openDatabase(name));
    console.info("[sqlite] native expo-sqlite found, wrapped openDatabase with openDatabaseAsync");
    return impl;
  }

  if (impl && typeof impl.openDatabaseAsync === "function") {
    console.info("[sqlite] native expo-sqlite provides openDatabaseAsync");
    return impl;
  }

  console.warn("[sqlite] expo-sqlite module found but does not expose openDatabase/openDatabaseAsync");
  return impl;
}

function openDatabaseCompat(name: string) {
  const NativeSQLite = getSQLiteModule();
  if (NativeSQLite && typeof NativeSQLite.openDatabaseAsync === "function") return NativeSQLite.openDatabaseAsync(name);
  if (NativeSQLite && typeof NativeSQLite.openDatabase === "function") return NativeSQLite.openDatabase(name);
  throw new Error("expo-sqlite: openDatabase / openDatabaseAsync not found on module");
}

export async function getDB(): Promise<any> {
  const dbOrPromise = openDatabaseCompat("songs.db");
  if (dbOrPromise && typeof dbOrPromise.then === "function") return await dbOrPromise;
  return dbOrPromise;
}

export async function initDB(): Promise<void> {
  const db = await getDB();
  if (!db || typeof db.transaction !== "function") {
    throw new Error("sqlite: getDB did not return a valid database instance");
  }
  db.transaction((tx: any) => {
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS songs (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, artist TEXT, image TEXT, audio TEXT);"
    );
  });
}
