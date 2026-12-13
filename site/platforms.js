/*
 * Platforme: kaj imas kje, priloznosti po platformi in provizije (brez DOM-a, testirano z Node-om).
 *
 * Provizije so preverjene na uradnih straneh na dan CHECKED. Kjer stran avtomatskega branja
 * ne dovoli, je platforma oznacena kot "ni preverjeno" in ima samo povezavo na uradni cenik.
 * Informativno - ne nasvet za trgovanje.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Platforms = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var CHECKED = "13. 12. 2026";
  var STABLES = new Set(["USDC", "USDT", "DAI", "FDUSD", "USDE", "PYUSD", "EURC"]);

  // kind: borza | aplikacija | posrednik | denarnica | varcevanje
  var INFO = {
    "Bitstamp": {
      kind: "borza", feesUrl: "https://www.bitstamp.net/fee-schedule/",
      fees: null,
      tips: ["Bitstamp je klasicna borza: provizija je odvisna od 30-dnevnega prometa (maker/taker). Za vecje nakupe uporabljaj limit narocila (maker)."],
    },
    "Revolut": {
      kind: "aplikacija", feesUrl: "https://www.revolut.com/legal/crypto-fees/",
      fees: null,
      tips: ["Provizija za kripto je v aplikaciji Revolut odvisna od paketa (Standard, Plus, Premium, Metal, Ultra). Revolut X (borza v Revolutu) ima obicajno nizje provizije kot nakup v aplikaciji."],
    },
    "Crypto.com": {
      kind: "aplikacija", feesUrl: "https://crypto.com/exchange/document/fees-limits",
      fees: null,
      earn: { url: "https://crypto.com/eea/earn", note: "Staking v aplikaciji (EEA), \"do\" letno:", rates: { SOL: 5, AVAX: 5, NEAR: 4.5, BNB: 1.5, TAO: 3 }, extra: "Private Members dobijo +1 % letno v CRO." },
      tips: ["Nakup v aplikaciji Crypto.com ima vgrajen razpon (spread); Crypto.com Exchange je za vecje posle obicajno cenejsi."],
    },
    "Iconomi": {
      kind: "posrednik", feesUrl: "https://www.iconomi.com/sl/provizije-podrobnosti",
      fees: [
        ["Nakup / prodaja posamezne kriptovalute", "0,85 % (pod \u20ac250.000 mes. prometa; nizje: 0,70 % / 0,55 % / 0,40 % / 0,35 %), min. 0,50 \u20ac; brez spreada"],
        ["Rebalans strategije", "0,45 % od zamenjanega dela (nizje pri vecjem prometu)"],
        ["Strategije (kopiranje)", "letna provizija za posnemanje vecinoma pod 2 % (0-10 %), provizija na uspesnost vecinoma pod 6 % (0-30 %)"],
        ["Skrbniska provizija", "0,5 % letno od sredstev"],
        ["Polog", "kripto in SEPA brezplacno; kartica 3 %"],
        ["Dvig EUR", "SEPA 0,50-1,50 \u20ac; kartica 3 %"],
        ["Dvig kripta (fiksno)", "BTC 0,00021, ETH 0,0067, USDC 10, USDT 10"],
        ["Racun", "brez mesecne provizije (10 \u20ac/mesec le ob nepopolnih podatkih za preverjanje)"],
      ],
      tips: [],
    },
    "Binance": {
      kind: "borza", feesUrl: "https://www.binance.com/en/fee/schedule",
      fees: null,
      tips: ["Ce provizije placujes v BNB, so na Binance nizje (BNB imas na Binance). Za swing trgovanje je Binance obicajno med cenejsimi moznostmi."],
    },
    "Pionex": {
      kind: "borza z boti", feesUrl: "https://www.pionex.com/en/fees",
      fees: null,
      tips: ["Pionex je namenjen trgovalnim botom (grid). USDT, ki lezi brez bota, ne prinasa nicesar."],
    },
    "eToro": {
      kind: "posrednik", feesUrl: "https://www.etoro.com/trading/fees/",
      fees: [
        ["Nakup / prodaja kripta", "1 % na pozicijo (Bronze, Silver, Gold); nizje za Platinum, Platinum+ in Diamond"],
        ["Prenos kripta v eToro Money denarnico", "2 %"],
        ["Prenos iz/v zunanjo denarnico (eToro Money)", "brez eToro provizije, samo omreznina"],
        ["Dvig denarja", "lokalni racun (EUR): brez provizije; USD racun: $5 (min. $30)"],
        ["Pretvorba valut", "ob pologu/dvigu v ne-USD valuti; Platinum -50 %, Diamond brez"],
        ["Neaktivnost", "brez provizije"],
        ["Kratke pozicije in vzvod", "izvedeni kot CFD (niso tvoj kripto) + dnevne provizije cez noc"],
      ],
      tips: [],
    },
    "Nexo": {
      kind: "varcevanje", feesUrl: "https://nexo.com/earn-crypto",
      fees: [
        ["Obresti (Flexible Savings)", "do 13 % letno, dnevno izplacilo"],
        ["Obresti (Fixed-term, 1-12 mesecev)", "do 15 % letno"],
        ["Pogoj za obresti", "skupno stanje na Nexu vsaj $5.000 (in vklop obresti v aplikaciji)"],
        ["Visje obresti", "Platinum: vsaj 10 % portfelja v NEXO; +do 2 % ce obresti prejemas v NEXO"],
      ],
      tips: [],
    },
    "Coinbase": {
      kind: "borza", feesUrl: "https://www.coinbase.com/advanced-fees",
      fees: null,
      tips: ["Navaden nakup v aplikaciji Coinbase je obicajno drazji od Coinbase Advanced (borzni vmesnik)."],
    },
    "Phantom": {
      kind: "denarnica (Solana, EVM)", feesUrl: "https://help.phantom.com/articles/swap-tokens-in-phantom-5985106844435",
      fees: [
        ["Menjava (swap) v Phantomu", "0,85 % za vecino menjav + omreznina"],
        ["Brez Phantom provizije", "nekateri tokovi, npr. menjava iz USDC/USDT v Cash racun"],
        ["Staking SOL (native)", "min. 1 SOL; spremembe ob koncu epohe (2-3 dni)"],
        ["Liquid staking (PSOL, JitoSOL)", "nagrade brez zaklepanja; hitri izstop iz JitoSOL 0,1-0,3 %"],
      ],
      tips: [],
    },
    "Rabby": {
      kind: "denarnica (EVM)", feesUrl: "https://rabby.io/",
      fees: null,
      tips: ["Rabby je denarnica: placas omreznino (na Avalanche majhno), menjave pa gredo prek zunanjih borz (DEX) z njihovimi provizijami."],
    },
  };

  function fmtUsd(x) { return (x < 0 ? "-$" : "$") + Math.round(Math.abs(x)).toLocaleString("en-US"); }

  /*
   * Vrstice za eno platformo.
   * holdings: [{symbol, id, target_price, platforms: {Ime: {amount, avg_buy_price}}}]
   * prices:   {id: {price, h24, d7, name}}
   */
  function platformRows(holdings, prices, platform) {
    var rows = [];
    (holdings || []).forEach(function (h) {
      var p = h.platforms && h.platforms[platform];
      if (!p || !(p.amount > 0)) return;
      var m = prices[h.id] || {};
      var price = m.price === undefined ? null : m.price;
      var value = price === null ? null : price * p.amount;
      var avg = p.avg_buy_price || null;
      rows.push({
        symbol: h.symbol, name: m.name || h.note || "", amount: p.amount, price: price, value: value,
        avg: avg, pl: price !== null && avg ? (price / avg - 1) * 100 : null,
        plUsd: price !== null && avg ? (price - avg) * p.amount : null,
        h24: m.h24 === undefined ? null : m.h24, target: h.target_price || null,
      });
    });
    rows.sort(function (a, b) { return (b.value || 0) - (a.value || 0); });
    return rows;
  }

  function summarize(rows) {
    var value = 0, cost = 0, stable = 0;
    rows.forEach(function (r) {
      if (r.value !== null) value += r.value;
      if (r.avg) cost += r.avg * r.amount;
      if (STABLES.has(r.symbol) && r.value !== null) stable += r.value;
    });
    return { value: value, cost: cost, pl: cost > 0 ? (value / cost - 1) * 100 : null, stable: stable };
  }

  /*
   * Priloznosti in opozorila za platformo.
   * ctx: {total (vrednost celotnega portfelja), signals: {SYM: {setups: [{label, rr}], rsiD, fomo: {h24}}}}
   * Vrne [{kind: "buy"|"sell"|"info"|"warn", sym?, text}]
   */
  function opportunities(platform, rows, ctx) {
    var out = [], info = INFO[platform] || {}, s = summarize(rows);
    var sig = (ctx && ctx.signals) || {};

    rows.forEach(function (r) {
      var g = sig[r.symbol] || {};
      if (g.setups && g.setups.length) {
        var best = g.setups[0];
        out.push({ kind: "buy", sym: r.symbol, text: "Nakupni setup: " + g.setups.map(function (x) { return x.label; }).join(", ") +
          " (R:R " + best.rr.toFixed(1) + "). Podrobnosti v razdelku Swing trade." });
      }
      if (g.fomo) {
        out.push({ kind: "sell", sym: r.symbol, text: "FOMO rast (24h " + (g.fomo.h24 >= 0 ? "+" : "") + g.fomo.h24.toFixed(1) +
          " %). Po takih skokih pogosto sledi popravek: razmisli o zaklepanju dela dobicka ali o stop-lossu." });
      }
      if (g.rsiD !== null && g.rsiD !== undefined && g.rsiD >= 70) {
        out.push({ kind: "sell", sym: r.symbol, text: "Dnevni RSI " + g.rsiD.toFixed(0) + " (prekupljeno). Kratkorocno je popravek bolj verjeten: razmisli o delni prodaji ali dvigu stop-lossa." });
      }
      if (r.target && r.price !== null && r.price >= r.target) {
        out.push({ kind: "sell", sym: r.symbol, text: "Ciljna cena " + r.target + " je dosezena." });
      }

      var rate = info.earn && info.earn.rates[r.symbol];
      if (rate) {
        out.push({ kind: "info", sym: r.symbol, text: "Na " + platform + " lahko " + r.symbol + " stakas (do " + rate + " % letno, " + fmtUsd((r.value || 0) * rate / 100) + " na leto pri sedanji vrednosti)." });
      }
    });

    // velik dobicek / velika izguba glede na nakupne cene na tej platformi (ena vrstica za vse)
    var big = function (f) {
      return rows.filter(function (r) { return r.pl !== null && !STABLES.has(r.symbol) && f(r.pl); })
        .sort(function (a, b) { return Math.abs(b.plUsd) - Math.abs(a.plUsd); })
        .map(function (r) { return r.symbol + " " + (r.pl > 0 ? "+" : "") + r.pl.toFixed(0) + " % (" + fmtUsd(r.plUsd) + ")"; });
    };
    var gains = big(function (x) { return x >= 50; }), losses = big(function (x) { return x <= -40; });
    if (gains.length) out.push({ kind: "info", text: "Velik dobicek glede na nakupno ceno: " + gains.join(", ") + ". Razmisli, ali del dobicka zaklenes." });
    if (losses.length) out.push({ kind: "info", text: "Velika izguba glede na nakupno ceno: " + losses.join(", ") + ". Ne prodajaj v paniki; preveri, ali razlog za nakup se velja." });

    // pravila posamezne platforme
    if (platform === "Nexo" && s.value < 5000) {
      out.push({ kind: "warn", text: "Na Nexu imas " + fmtUsd(s.value) + ". Obresti se obracunavajo sele pri skupnem stanju vsaj $5.000, zato trenutno najverjetneje ne dobivas nic. Moznosti: dopolni na $5.000+ ali premakni sredstva tja, kjer donos dobis." });
    }
    if (platform === "eToro" && rows.length) {
      out.push({ kind: "warn", text: "eToro zaracuna 1 % ob nakupu in 1 % ob prodaji (skupaj ~2 %). Za kratkorocno (swing) trgovanje je obicajno cenejsa borza, npr. Binance ali Bitstamp." });
    }
    if (platform === "Iconomi" && s.value > 0) {
      out.push({ kind: "warn", text: "Iconomi zaracuna 0,5 % letno za hrambo (~" + fmtUsd(s.value * 0.005) + " na leto pri " + fmtUsd(s.value) +
        "), USDT pa ne prinasa donosa. Dvig USDT stane fiksno 10 USDT (" + Math.round(10 / Math.max(s.value, 1) * 100) + " % stanja), zato je smiselno sredstva ali porabiti na Iconomiju (nakup 0,85 %) ali jih dvigniti naenkrat." });
    }
    if (platform === "Phantom") {
      var sol = rows.find(function (r) { return r.symbol === "SOL"; });
      if (sol && sol.amount >= 1) {
        out.push({ kind: "info", sym: "SOL", text: "Imas " + sol.amount + " SOL: dovolj za staking v Phantomu (min. 1 SOL) ali liquid staking (PSOL/JitoSOL)." });
      }
      out.push({ kind: "info", text: "Menjave v Phantomu stanejo 0,85 % + omreznina. Za vecje zneske je cenejsa centralizirana borza." });
    }
    if (s.stable >= 100 && !(info.earn) && platform !== "Nexo" && platform !== "Iconomi") {
      out.push({ kind: "info", text: fmtUsd(s.stable) + " v stabilnih kovancih tukaj ne prinasa donosa. Lahko jih uporabis za nakupne priloznosti ali preneses na platformo z obrestmi." });
    }
    if (ctx && ctx.total > 0 && s.value / ctx.total >= 0.4) {
      out.push({ kind: "warn", text: "Na tej platformi imas " + Math.round(s.value / ctx.total * 100) + " % celotnega premozenja. Razmisli o razprsitvi tveganja platforme." });
    }
    (info.tips || []).forEach(function (t) { out.push({ kind: "info", text: t }); });

    var order = { sell: 0, buy: 1, warn: 2, info: 3 };
    out.sort(function (a, b) { return order[a.kind] - order[b.kind]; });
    return out;
  }

  return { CHECKED: CHECKED, INFO: INFO, STABLES: STABLES, platformRows: platformRows, summarize: summarize, opportunities: opportunities };
});
