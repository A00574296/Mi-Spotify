import { Platform } from "react-native";

function getSQLiteModule(): any {
  
  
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

  
  
  let mod: any = null;
  try {
    
    mod = require("expo-sqlite");
  } catch (e) {
    console.warn("[sqlite] expo-sqlite require() failed — falling back to stub");
  }

  const impl = mod && (mod.default ?? mod);

  if (impl && typeof impl.openDatabase === "function" && typeof impl.openDatabaseAsync !== "function") {
    impl.openDatabaseAsync = (name: string) => Promise.resolve(impl.openDatabase(name));
    console.info("[sqlite] native expo-sqlite found, wrapped openDatabase with openDatabaseAsync");
    return impl;
  }

  if (impl && typeof impl.openDatabaseAsync === "function") {
    console.info("[sqlite] native expo-sqlite provides openDatabaseAsync");
    return impl;
  }

  console.warn("[sqlite] expo-sqlite module found but does not expose openDatabase/openDatabaseAsync; using stub instead");
  return {
    openDatabase: () => ({ transaction: (cb: any) => { if (typeof cb === 'function') cb({ executeSql: (_sql: string, _args?: any[], success?: any) => { if (typeof success === 'function') success(null, { rows: { length: 0, _array: [] } }); } }); } }),
    openDatabaseAsync: async () => ({ transaction: (cb: any) => { if (typeof cb === 'function') cb({ executeSql: (_sql: string, _args?: any[], success?: any) => { if (typeof success === 'function') success(null, { rows: { length: 0, _array: [] } }); } }); } }),
  };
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
