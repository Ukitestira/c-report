// Zagon: node --test site/platforms.test.js
const test = require("node:test");
const assert = require("node:assert");
const P = require("./platforms.js");

const holdings = [
  { symbol: "BTC", id: "bitcoin", target_price: 100000, platforms: { Nexo: { amount: 0.02, avg_buy_price: 50000 }, eToro: { amount: 0.01, avg_buy_price: 20000 } } },
  { symbol: "SOL", id: "solana", platforms: { Phantom: { amount: 1.5, avg_buy_price: 100 }, "Crypto.com": { amount: 10, avg_buy_price: 100 } } },
  { symbol: "USDC", id: "usd-coin", platforms: { Phantom: { amount: 500, avg_buy_price: 1 } } },
];
const prices = { bitcoin: { price: 48000, name: "Bitcoin" }, solana: { price: 50, name: "Solana" }, "usd-coin": { price: 1 } };

test("platformRows in summarize", () => {
  const r = P.platformRows(holdings, prices, "Phantom");
  assert.deepStrictEqual(r.map((x) => x.symbol), ["USDC", "SOL"]);
  assert.strictEqual(r[1].pl, -50);
  const s = P.summarize(r);
  assert.strictEqual(s.value, 575);
  assert.strictEqual(s.stable, 500);
  assert.strictEqual(P.platformRows(holdings, prices, "Binance").length, 0);
});

test("Nexo pod $5.000 -> opozorilo o obrestih", () => {
  const ops = P.opportunities("Nexo", P.platformRows(holdings, prices, "Nexo"), { total: 10000, signals: {} });
  assert.ok(ops.some((o) => o.kind === "warn" && /5\.000/.test(o.text)));
});

test("eToro: opozorilo o 1 % proviziji, dobicek nad 50 %", () => {
  const ops = P.opportunities("eToro", P.platformRows(holdings, prices, "eToro"), { total: 10000, signals: {} });
  assert.ok(ops.some((o) => o.kind === "warn" && /1 %/.test(o.text)));
  assert.ok(ops.some((o) => /Velik dobicek.*BTC \+140 %/.test(o.text)));
});

test("signali: setup, FOMO, RSI; prodaja pred nakupom", () => {
  const ctx = { total: 1e6, signals: { SOL: { setups: [{ label: "Pullback v trendu", rr: 2.4 }], rsiD: 75, fomo: { h24: 15 } } } };
  const ops = P.opportunities("Crypto.com", P.platformRows(holdings, prices, "Crypto.com"), ctx);
  const kinds = ops.filter((o) => o.sym === "SOL").map((o) => o.kind);
  assert.ok(kinds.includes("buy") && kinds.includes("sell"));
  assert.strictEqual(ops[0].kind, "sell");
  assert.ok(P.opportunities("Phantom", P.platformRows(holdings, prices, "Phantom"), { total: 1e6 }).some((o) => /Velika izguba.*SOL -50 % \(-\$75\)/.test(o.text)));
  assert.ok(ops.some((o) => /stakas \(do 5 %/.test(o.text)));
});

test("Phantom: staking SOL, prosti stabilni, koncentracija", () => {
  const ops = P.opportunities("Phantom", P.platformRows(holdings, prices, "Phantom"), { total: 1000, signals: {} });
  assert.ok(ops.some((o) => /min\. 1 SOL/.test(o.text)));
  assert.ok(ops.some((o) => /stabilnih kovancih/.test(o.text)));
  assert.ok(ops.some((o) => o.kind === "warn" && /5[78] %/.test(o.text)));
});

test("Iconomi: skrbniska provizija in dvig 10 USDT", () => {
  const h = [{ symbol: "USDT", id: "tether", platforms: { Iconomi: { amount: 211, avg_buy_price: 1 } } }];
  const ops = P.opportunities("Iconomi", P.platformRows(h, { tether: { price: 1 } }, "Iconomi"), { total: 1e6 });
  assert.ok(ops.some((o) => o.kind === "warn" && /0,5 % letno/.test(o.text) && /5 % stanja/.test(o.text)));
  assert.ok(P.INFO.Iconomi.fees.length >= 5);
});

test("vsaka platforma iz config.json ima podatke", () => {
  const cfg = require("../config.json");
  cfg.platforms.forEach((p) => assert.ok(P.INFO[p], "manjka INFO za " + p));
});
