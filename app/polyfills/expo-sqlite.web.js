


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
