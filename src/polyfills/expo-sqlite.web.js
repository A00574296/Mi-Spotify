// Web polyfill for expo-sqlite to prevent wa-sqlite.wasm import errors during web bundling.
// This file is placed outside `app/` so Expo Router doesn't treat it as a route.

export default {
  openDatabase: () => ({
    transaction: (cb) => {
      const tx = {
        executeSql: (_sql, _args, success) => {
          if (typeof success === "function") {
            success(tx, { rows: { length: 0, _array: [] } });
          }
        },
      };
      if (typeof cb === "function") cb(tx);
    },
    executeSql: () => {},
  }),
};
