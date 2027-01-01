const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const { MongoMemoryReplSet } = require("mongodb-memory-server-core");
const { connectDatabase } = require("./config/database");
const { app } = require("./index");
const { TransactionModel } = require("./model/TransactionModel");

test("register, sign in, trade concurrently, roll back failed writes and cancel a limit order", async t => {
  const replica = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  t.after(async () => {
    await mongoose.disconnect();
    await replica.stop();
  });
  await connectDatabase(replica.getUri("tradix_test"));
  app.locals.previewMarket = require("./services/previewMarket").createPreviewMarket();
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise(resolve => server.once("listening", resolve));
  let token;
  async function request(path, data, status = 200) {
    const response = await fetch("http://127.0.0.1:" + server.address().port + "/api/" + path, {
      method: data ? "POST" : "GET",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    assert.equal(response.status, status, result.message);
    return result;
  }
  const credentials = { email: "Test@example.com", password: "LocalOnly123" };
  const account = await request("auth/register", { ...credentials, name: "Tester" }, 201);
  assert.deepEqual(Object.keys(account.user).sort(), ["email", "id", "name"]);
  token = (await request("auth/login", credentials)).token;
  const buy = { name: "RELIANCE", mode: "BUY", qty: 1 };
  await Promise.all([1, 2, 3].map(i => request("orders", { ...buy, idempotencyKey: "buy-" + i }, 201)));
  const duplicate = await request("orders", { ...buy, idempotencyKey: "buy-1" });
  assert.equal(duplicate.idempotentReplay, true);
  const wallet = (await request("auth/me")).wallet;
  assert.equal(wallet.balance, 100000 - 3 * duplicate.order.price);
  const fault = t.mock.method(TransactionModel, "create", async () => { throw new Error("test failure"); });
  await request("orders", buy, 500);
  fault.mock.restore();
  assert.equal((await request("holdings"))[0].qty, 3);
  assert.equal((await request("orders")).length, 3);
  assert.equal((await request("auth/me")).wallet.balance, wallet.balance);
  const limit = { ...buy, orderType: "LIMIT", price: 1 };
  await request("orders", { ...limit, price: 0.001 }, 400);
  const pending = await request("orders", limit, 201);
  assert.equal(pending.wallet.reserved, 1);
  const cancelled = await request("orders/" + pending.order._id + "/cancel", {});
  assert.equal(cancelled.wallet.reserved, 0);
  await request("orders", { ...buy, mode: "SELL", qty: 3 }, 201);
  assert.equal((await request("portfolio/analytics")).summary.availableCash, 100000);

  await request("orders", buy, 201);
  const sell = await request("orders", { ...limit, mode: "SELL", price: 1290 }, 201);
  assert.equal(sell.order.status, "PENDING");
  await request("alerts", { symbol: "RELIANCE", condition: "ABOVE", targetPrice: 1290 }, 201);
  const step = await request("preview/advance", {});
  assert.equal(step.fills, 1);
  assert.equal(step.triggeredCount, 1);
  assert.equal((await request("notifications")).notifications.length, 1);
  const filled = (await request("orders")).find(o => o._id === sell.order._id);
  assert.equal(filled.status, "EXECUTED");
  assert.ok(filled.executedPrice >= 1290);
  assert.equal((await request("holdings")).length, 0);
  const bid = await request("orders", { ...limit, price: 1310 }, 201);
  assert.equal(bid.order.status, "PENDING");
  await request("preview/advance", {});
  await request("preview/advance", {});
  assert.equal((await request("auth/me")).wallet.reserved, 0);
  assert.equal((await request("holdings"))[0].qty, 1);
  assert.equal((await request("orders")).filter(o => o._id === bid.order._id).length, 1);
  assert.equal((await request("notifications")).notifications.length, 1);

  const other = await request("auth/register", { ...credentials, email: "other@example.com", name: "Other" }, 201);
  token = other.token;
  assert.equal((await request("market/stocks/RELIANCE")).stock.price, 1284.5);
  assert.deepEqual(await request("orders"), []);
  assert.equal((await request("notifications")).notifications.length, 0);
  await request("orders/" + bid.order._id + "/cancel", {}, 404);
});
