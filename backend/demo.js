// The preview must never seed the database configured in backend/.env.
const { MongoMemoryReplSet } = require("mongodb-memory-server-core");
const express = require("express");
const path = require("node:path");
const mongoose = require("mongoose");

async function main() {
  for (const folder of ["frontend", "dashboard"]) {
    if (!require("node:fs").existsSync(path.resolve(__dirname, "..", folder, "build", "index.html"))) {
      throw new Error("Missing React build. Run npm run demo from the project root.");
    }
  }
  process.env.JWT_SECRET = require("node:crypto").randomBytes(32).toString("hex");
  const replica = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  process.env.MONGO_URL = replica.getUri("tradix_preview");
  process.env.AI_API_KEY = "";
  process.env.DEMO_USER_PASSWORD = "Demo@1234";
  process.env.FRONTEND_URL = "http://localhost:3000";
  process.env.DASHBOARD_URL = "http://localhost:3001";
  const { app } = require("./index");
  const { seed } = require("./seed");
  const { connectDatabase } = require("./config/database");
  const { createPreviewMarket } = require("./services/previewMarket");
  const servers = [];
  async function shutdown(code = 0) {
    for (const server of servers) server.close();
    await mongoose.disconnect();
    await replica.stop();
    process.exit(code);
  }
  process.once("SIGINT", () => shutdown());
  process.once("SIGTERM", () => shutdown());

  function listen(site, port) {
    return new Promise((resolve, reject) => {
      servers.push(site.listen(port, "localhost", resolve).once("error", reject));
    });
  }
  try {
    await seed();
    await connectDatabase(process.env.MONGO_URL);
    app.locals.previewMarket = createPreviewMarket();
    await listen(app, 3002);
    for (const [folder, port] of [["frontend", 3000], ["dashboard", 3001]]) {
      const dir = path.resolve(__dirname, "..", folder, "build");
      const site = express();
      site.get("/preview.json", (_, res) => res.json({ temporary: true }));
      site.use(express.static(dir));
      site.get("/{*path}", (_, res) => res.sendFile(path.join(dir, "index.html")));
      await listen(site, port);
    }
    console.log("Open http://localhost:3000 • Temporary database • Ctrl+C to stop");
  } catch (error) {
    console.error(error);
    await shutdown(1);
  }
}
main().catch(error => { console.error(error); process.exit(1); });
