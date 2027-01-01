const dns = require("dns");
const mongoose = require("mongoose");

mongoose.set("transactionAsyncLocalStorage", true);
let transactional = false;

async function connectDatabase(uri) {
  try {
    await mongoose.connect(uri);
  } catch (err) {
    const isSrvLookupError =
      uri.startsWith("mongodb+srv://") &&
      (err.code === "ENOTFOUND" || String(err.message).includes("querySrv"));

    if (!isSrvLookupError) {
      throw err;
    }

    console.warn("[db] SRV DNS lookup failed on default resolver; retrying with 8.8.8.8 / 1.1.1.1...");
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    await mongoose.connect(uri);
  }

  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  transactional = Boolean(hello.setName || hello.msg === "isdbgrid");
  if (!transactional) {
    console.warn("Standalone MongoDB only supports best-effort rollback. Use a replica set for atomic trades.");
  }
  await Promise.all(Object.values(mongoose.models).map(model => model.init()));
}

function runTrade(operation) {
  if (!transactional) return operation();
  return mongoose.connection.transaction(operation);
}

module.exports = { connectDatabase, runTrade, usesTransactions: () => transactional };
