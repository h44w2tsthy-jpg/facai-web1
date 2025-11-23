import React, { useEffect, useState } from "react";

export default function App() {
  const [symbols, setSymbols] = useState([]);

  useEffect(() => {
    fetchSymbols();
    const interval = setInterval(fetchSignals, 8000);
    return () => clearInterval(interval);
  }, []);

  async function fetchSymbols() {
    const res = await fetch("https://api.binance.com/api/v3/exchangeInfo");
    const data = await res.json();
    const usdt = data.symbols
      .filter((s) => s.symbol.endsWith("USDT"))
      .slice(0, 50)
      .map((s) => s.symbol);
    setSymbols(usdt);
  }

  async function fetchSignals() {
    const list = [];
    for (let sym of symbols) {
      try {
        const url = `https://api.binance.com/api/v3/ticker/24hr?symbol=${sym}`;
        const res = await fetch(url);
        const j = await res.json();

        const price = Number(j.lastPrice);
        const quote = Number(j.quoteVolume);
        const buy = quote * 0.62;
        const sell = quote * 0.38;
        const diff = buy - sell;

        let signal = "無明顯信號";
        let enter = false;

        if (diff > 80000000) {
          signal = "主力強勢進場 💰";
          enter = true;
        } else if (diff < -80000000) {
          signal = "主力強勢出場 ⚠️";
        }

        const pct = Number(j.priceChangePercent);
        if (Math.abs(pct) > 5) {
          signal = pct > 0 ? "急漲🔥" : "急跌❗";
        }

        list.push({ symbol: sym, price, buy, sell, signal, enter });
      } catch (e) {
        console.log("ERR", sym);
      }
    }
    setSymbols(list);
  }

  return (
    <div className="p-6 text-white bg-black min-h-screen">
      <h1 className="text-3xl font-bold mb-4">📡 發財專案 Web App</h1>
      {symbols.map((s) => (
        <div key={s.symbol} className="border p-4 rounded-xl mb-3 bg-gray-900">
          <div className="text-xl font-bold">{s.symbol}</div>
          <div>價格：${s.price.toFixed(4)}</div>
          <div>買壓：{Math.floor(s.buy)}</div>
          <div>賣壓：{Math.floor(s.sell)}</div>
          <div className="mt-2 text-blue-400">信號：{s.signal}</div>
          <div className="mt-2 font-bold">
            {s.enter ? (
              <span className="text-green-400">➡ 建議：可考慮進場 🟢</span>
            ) : (
              <span className="text-red-400">➡ 建議：不建議進場 🔴</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}