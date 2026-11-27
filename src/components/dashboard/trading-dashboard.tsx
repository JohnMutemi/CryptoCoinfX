"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  ChevronDown,
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Send,
  Sun,
  Trophy,
  WalletCards,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { MarketChart, type ChartInterval } from "@/components/dashboard/market-chart";
import { signOutAction } from "@/lib/session-actions";

type Tab = "trade" | "chat" | "top" | "wallet";
type Trade = { id: number; side: "BUY" | "SELL"; amount: number; duration: number; symbol: string; status: "Open" };

const symbols = [
  { name: "BTC/KES", price: "10,420.38", change: "+2.84%" },
  { name: "ETH/KES", price: "421.06", change: "+1.16%" },
  { name: "SOL/KES", price: "218.42", change: "-0.42%" },
];

export function TradingDashboard({ user }: { user?: { name: string | null; email: string } }) {
  const [tab, setTab] = useState<Tab>("trade");
  const [mode, setMode] = useState<"real" | "demo">("demo");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [symbol, setSymbol] = useState("BTC/KES");
  const [chartInterval, setChartInterval] = useState<ChartInterval>("5m");
  const [amount, setAmount] = useState(100);
  const [duration, setDuration] = useState(60);
  const [balance, setBalance] = useState(129000);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [side, setSide] = useState<"BUY" | "SELL">("BUY");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(["Welcome to the simulated trade room."]);
  const [modal, setModal] = useState<"guide" | null>(null);
  const [notice, setNotice] = useState("Demo market — no real funds or live execution");

  const livePrice = useMemo(() => symbols.find((item) => item.name === symbol)?.price ?? "10,420.38", [symbol]);

  function placeTrade() {
    if (amount < 50 || amount > 50000) {
      setNotice("Trade amount must be between KSh 50 and KSh 50,000");
      return;
    }
    if (amount > balance) {
      setNotice("Insufficient simulated balance");
      return;
    }
    setBalance((current) => current - amount);
    setTrades((current) => [{ id: Date.now(), side, amount, duration, symbol, status: "Open" }, ...current]);
    setNotice(`${side} order placed for KSh ${amount.toLocaleString()} — simulated`);
  }

  function sendMessage() {
    const clean = message.trim();
    if (!clean) return;
    setMessages((current) => [...current, clean]);
    setMessage("");
  }

  return (
    <main className={theme === "light" ? "theme-light" : ""}>
      <div className="min-h-screen bg-[#080d18] text-[#f5f7fa]">
        <header className="sticky top-0 z-30 h-16 border-b border-[#202b3d] bg-[#0d1422]/95 px-3 backdrop-blur md:h-[68px] md:px-6">
          <div className="mx-auto flex h-full max-w-[1600px] items-center gap-2 md:gap-4">
            <BrandLogo className="dashboard-brand" labelClassName="max-[380px]:hidden" />
            <div className="ml-auto hidden items-center rounded-md border border-[#27344a] p-1 sm:flex">
              <button onClick={() => { setMode("real"); setNotice("Real mode is unavailable; this release supports demo trading only"); }} className={mode === "real" ? "mode-active" : "mode-button"}>Real</button>
              <button onClick={() => { setMode("demo"); setNotice("Demo mode active — simulated funds only"); }} className={mode === "demo" ? "mode-active" : "mode-button"}>Demo</button>
            </div>
            <button className="icon-button dashboard-theme-button" aria-label="Toggle theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button onClick={() => setModal("guide")} className="hidden text-sm text-[#aab5c5] hover:text-white md:block">How to Trade</button>
            {user ? <><Link href="/account" className="auth-button auth-login !inline-flex">{user.name || "Account"}</Link><form action={signOutAction}><button className="auth-button auth-register">Sign out</button></form></> : <><Link href="/login" className="auth-button auth-login !inline-flex">Login</Link><Link href="/register" className="auth-button auth-register">Register</Link></>}
          </div>
        </header>

        <div className="mx-auto grid max-w-[1600px] grid-cols-1 pb-[calc(4rem+env(safe-area-inset-bottom))] xl:h-[calc(100dvh-68px)] xl:grid-cols-[minmax(0,1fr)_320px_300px] xl:pb-0">
          <section className="flex min-w-0 flex-col border-r border-[#202b3d] xl:min-h-0">
            <div className="flex h-[76px] items-center justify-between border-b border-[#202b3d] bg-[#101827] px-4 md:px-5">
              <div>
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-[#8290a3]">Demo Balance <span className="size-1.5 rounded-full bg-emerald-400" /></div>
                <div className="mt-1 text-xl font-bold text-emerald-400">KSh {balance.toLocaleString("en-KE", { minimumFractionDigits: 2 })}</div>
              </div>
              <button onClick={() => { const names = symbols.map((item) => item.name); const next = names[(names.indexOf(symbol) + 1) % names.length]; setSymbol(next); setNotice(`${next} simulated market selected`); }} className="flex items-center gap-3 rounded-md border border-[#27344a] bg-[#151f30] px-3 py-2">
                <div className="text-left"><div className="text-xs font-bold">{symbol}</div><div className="mt-0.5 text-[10px] text-emerald-400">SIMULATED</div></div><ChevronDown size={14} />
              </button>
            </div>

            <div className="relative h-[clamp(280px,48svh,440px)] min-h-0 overflow-hidden bg-[#0b1424] sm:h-[clamp(340px,58vh,520px)] xl:h-auto xl:flex-1">
              <div className="absolute left-2 top-2 z-10 rounded-md border border-[#263246] bg-[#101827]/90 px-2 py-1.5 sm:left-4 sm:top-4 sm:px-3 sm:py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#8290a3]">{symbol}</div>
                <div className="mt-1 font-mono text-sm font-bold text-emerald-400">{livePrice}</div>
              </div>
              <div className="absolute right-2 top-2 z-10 rounded-md border border-[#263246] bg-[#101827]/90 p-1 sm:right-4 sm:top-4">
                {(["1m", "5m", "15m"] as const).map((interval) => <button key={interval} aria-pressed={chartInterval === interval} className={`h-7 rounded px-2 text-[10px] ${chartInterval === interval ? "bg-[#263246] text-white" : "text-[#8290a3]"}`} onClick={() => { setChartInterval(interval); setNotice(`${interval} simulated candles selected`); }}>{interval}</button>)}
              </div>
              <MarketChart symbol={symbol} interval={chartInterval} />
              <div className="absolute bottom-2 left-2 rounded-md bg-[#101827]/80 px-2 py-1 text-[8px] text-[#8290a3] sm:bottom-3 sm:left-4 sm:text-[9px]">SIMULATED DATA • NOT A LIVE MARKET FEED</div>
            </div>
          </section>

          <section className="border-b border-[#202b3d] bg-[#101827] px-4 py-4 pb-20 md:px-5 xl:min-h-0 xl:overflow-y-auto xl:border-r xl:border-b-0 xl:pb-5">
              <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-bold">Trading Panel</h2><span className="rounded-full border border-[#263246] px-2 py-1 text-[9px] font-bold text-emerald-400">DEMO</span></div>
              <div className="grid grid-cols-2 gap-3">
                <button onClick={() => setSide("BUY")} className={side === "BUY" ? "buy-button active-action" : "buy-button"}>BUY</button>
                <button onClick={() => setSide("SELL")} className={side === "SELL" ? "sell-button active-action" : "sell-button"}>SELL</button>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-[minmax(220px,1fr)_auto] xl:grid-cols-1">
                <div>
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#8290a3]">Trade amount</div>
                  <div className="flex items-center rounded-md border border-[#27344a] bg-[#151f30]">
                    <button className="amount-button" aria-label="Decrease amount" onClick={() => setAmount((v) => Math.max(50, v - 50))}><Minus size={15} /></button>
                    <input aria-label="Stake amount" type="number" min="50" max="50000" value={amount} onChange={(event) => setAmount(Math.max(0, Number(event.target.value)))} className="h-10 min-w-0 flex-1 border-x border-[#27344a] bg-transparent px-3 text-center text-sm font-bold outline-none" />
                    <button className="amount-button" aria-label="Increase amount" onClick={() => setAmount((v) => Math.min(50000, v + 50))}><Plus size={15} /></button>
                  </div>
                  <div className="mt-2 flex gap-2 overflow-x-auto">
                    {[50, 100, 250, 500, 1000].map((preset) => <button key={preset} onClick={() => setAmount(preset)} className="min-w-[66px] rounded border border-[#27344a] px-2 py-1.5 text-[10px] text-[#aab5c5] hover:border-emerald-500 hover:text-emerald-400">KSh {preset.toLocaleString()}</button>)}
                    <button onClick={() => setAmount(50)} className="preset-button">Min</button>
                    <button onClick={() => setAmount(Math.min(balance, 50000))} className="preset-button">Max</button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 md:w-[220px] md:grid-cols-1 xl:w-full xl:grid-cols-1">
                  <div><div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#8290a3]">Duration</div><div className="flex gap-2">{[30, 60, 300].map((value) => <button key={value} onClick={() => setDuration(value)} className={`h-9 flex-1 rounded border text-[11px] ${duration === value ? "border-emerald-400 text-emerald-400" : "border-[#27344a] text-[#8290a3]"}`}>{value < 60 ? `${value}s` : `${value / 60}m`}</button>)}</div></div>
                  <button onClick={placeTrade} className="mt-auto h-10 rounded-md bg-emerald-500 text-xs font-black text-[#07110d] hover:bg-emerald-400">PLACE {side} TRADE</button>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-[#263246] bg-[#151f30] p-3">
                <div><div className="text-[10px] text-[#8290a3]">Live price <span className="text-[9px]">(simulated)</span></div><div className="mt-1 font-mono text-sm font-bold text-emerald-400">{livePrice}</div></div>
                <div className="text-right"><div className="text-[10px] text-[#8290a3]">Stake</div><div className="mt-1 text-sm font-bold">KSh {amount.toLocaleString("en-KE", { minimumFractionDigits: 2 })}</div></div>
              </div>
              <div className="mt-5 border-t border-[#263246] pt-4">
                <h3 className="mb-3 text-xs font-bold text-[#8290a3]">OPEN POSITIONS</h3>
                {trades.length === 0 ? <p className="rounded-md border border-dashed border-[#263246] p-4 text-center text-xs text-[#8290a3]">Your demo trades will appear here.</p> : <div className="space-y-2">{trades.slice(0, 4).map((trade) => <div key={trade.id} className="rounded-md border border-[#263246] bg-[#151f30] p-3"><div className="flex justify-between text-xs"><span className={trade.side === "BUY" ? "font-bold text-emerald-400" : "font-bold text-red-400"}>{trade.side} · {trade.symbol}</span><span className="text-[#8290a3]">OPEN</span></div><div className="mt-2 flex justify-between text-[11px]"><span>KSh {trade.amount.toLocaleString()}</span><span className="text-[#8290a3]">{trade.duration}s</span></div></div>)}</div>}
              </div>
          </section>

          <aside className="hidden bg-[#0d1422] xl:flex xl:flex-col">
            <div className="grid grid-cols-4 border-b border-[#202b3d]">
              {([ ["trade","Trade",BarChart3], ["chat","Chat",MessageCircle], ["top","Top",Trophy], ["wallet","Wallet",WalletCards] ] as const).map(([name, label, Icon]) => <button key={name} onClick={() => setTab(name)} className={`flex h-[70px] flex-col items-center justify-center gap-1 text-[10px] ${tab === name ? "text-emerald-400" : "text-[#8290a3]"}`}><Icon size={18}/>{label}</button>)}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {tab === "trade" && <TradeHistory trades={trades} />}
              {tab === "chat" && <ChatPanel messages={messages} message={message} setMessage={setMessage} sendMessage={sendMessage} />}
              {tab === "top" && <TopPanel symbol={symbol} setSymbol={setSymbol} />}
              {tab === "wallet" && <WalletPanel balance={balance} />}
            </div>
          </aside>
        </div>

        {tab !== "trade" && <section aria-label={`${tab} panel`} className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-0 right-0 z-20 max-h-[min(52dvh,440px)] overflow-y-auto border-t border-[#263246] bg-[#0d1422] p-4 shadow-[0_-16px_40px_rgba(0,0,0,.3)] xl:hidden"><div className="mx-auto max-w-md"><div className="mb-1 flex justify-end"><button type="button" aria-label="Close panel" onClick={() => setTab("trade")} className="grid size-10 place-items-center rounded-lg border border-[#263246] bg-[#151f30] text-[#aab5c5] hover:text-white"><X size={18}/></button></div>{tab === "chat" && <ChatPanel messages={messages} message={message} setMessage={setMessage} sendMessage={sendMessage} />}{tab === "top" && <TopPanel symbol={symbol} setSymbol={setSymbol} />}{tab === "wallet" && <WalletPanel balance={balance} />}</div></section>}

        <nav className="fixed bottom-0 left-0 right-0 z-30 grid h-[calc(4rem+env(safe-area-inset-bottom))] grid-cols-4 border-t border-[#263246] bg-[#0d1422] pb-[env(safe-area-inset-bottom)] xl:hidden">
          {([ ["trade","Trade",BarChart3], ["chat","Chat",MessageCircle], ["top","Top",Trophy], ["wallet","Wallet",WalletCards] ] as const).map(([name,label,Icon]) => <button key={name} onClick={() => { setTab(name); setNotice(`${label} panel selected`); }} className={`flex flex-col items-center justify-center gap-1 text-[10px] ${tab === name ? "text-emerald-400" : "text-[#8290a3]"}`}><Icon size={18}/>{label}</button>)}
        </nav>

        <div className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 lg:bottom-5" role="status"><div className="max-w-[calc(100vw-32px)] rounded-md border border-[#263246] bg-[#151f30] px-3 py-2 text-center text-[11px] text-[#cbd4df] shadow-xl">{notice}</div></div>

        {modal && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/70 p-4" onClick={() => setModal(null)} onKeyDown={(event) => { if (event.key === "Escape") setModal(null); }}><section role="dialog" aria-modal="true" aria-labelledby="trade-guide-title" className="my-auto w-full max-w-sm rounded-xl border border-[#263246] bg-[#101827] p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="mb-4 flex items-center justify-between"><h2 id="trade-guide-title" className="font-bold">How to Trade</h2><button type="button" aria-label="Close dialog" onClick={() => setModal(null)} className="grid size-10 place-items-center rounded-lg border border-[#263246] bg-[#151f30] text-[#aab5c5] hover:text-white"><X size={18}/></button></div><p className="text-sm leading-7 text-[#aab5c5]">Choose BUY or SELL, set a simulated stake and duration, then place the trade. This interface does not execute real orders or use live market feeds.</p></section></div>}
      </div>
    </main>
  );
}

function TradeHistory({ trades }: { trades: Trade[] }) {
  return <><h3 className="mb-3 text-xs font-bold text-[#8290a3]">TRADE HISTORY</h3>{trades.length === 0 ? <div className="rounded-lg border border-dashed border-[#263246] px-4 py-8 text-center"><BarChart3 className="mx-auto mb-2 text-[#8290a3]" size={22}/><p className="text-xs text-[#8290a3]">No open demo trades</p></div> : <div className="space-y-2">{trades.map((trade) => <div key={trade.id} className="rounded-md border border-[#263246] bg-[#151f30] p-3"><div className="flex items-center justify-between"><span className={trade.side === "BUY" ? "text-xs font-bold text-emerald-400" : "text-xs font-bold text-red-400"}>{trade.side} · {trade.symbol}</span><span className="text-[10px] text-[#8290a3]">Open</span></div><div className="mt-2 flex justify-between text-xs"><span>KSh {trade.amount.toLocaleString()}</span><span className="text-[#8290a3]">{trade.duration}s</span></div></div>)}</div>}</>;
}

function ChatPanel({ messages, message, setMessage, sendMessage }: { messages: string[]; message: string; setMessage: (value: string) => void; sendMessage: () => void }) {
  return <><h3 className="mb-3 text-xs font-bold text-[#8290a3]">TRADE CHAT</h3><div className="mb-3 h-[280px] space-y-2 overflow-y-auto rounded-lg border border-[#263246] bg-[#101827] p-3">{messages.map((item, index) => <div key={`${item}-${index}`} className="rounded-md bg-[#151f30] px-3 py-2 text-xs text-[#cbd4df]">{item}</div>)}</div><div className="flex gap-2"><input value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") sendMessage(); }} placeholder="Message" className="h-10 min-w-0 flex-1 rounded-md border border-[#27344a] bg-[#151f30] px-3 text-xs outline-none focus:border-emerald-500"/><button aria-label="Send message" onClick={sendMessage} className="grid size-10 place-items-center rounded-md bg-emerald-500 text-[#07110d]"><Send size={15}/></button></div></>;
}

function TopPanel({ symbol, setSymbol }: { symbol: string; setSymbol: (value: string) => void }) {
  return <><h3 className="mb-3 text-xs font-bold text-[#8290a3]">TOP MOVERS</h3><div className="space-y-2">{symbols.map((item) => <button key={item.name} onClick={() => setSymbol(item.name)} className={`flex w-full items-center justify-between rounded-md border px-3 py-3 text-xs ${symbol === item.name ? "border-emerald-500 bg-[#151f30]" : "border-[#263246] bg-[#151f30]"}`}><span><strong>{item.name}</strong><span className="ml-2 text-[10px] text-[#8290a3]">{item.price}</span></span><span className={item.change.startsWith("+") ? "text-emerald-400" : "text-red-400"}>{item.change}</span></button>)}</div></>;
}

function WalletPanel({ balance }: { balance: number }) {
  return <><h3 className="mb-3 text-xs font-bold text-[#8290a3]">DEMO WALLET</h3><div className="rounded-lg border border-[#263246] bg-[#151f30] p-4"><div className="text-[10px] uppercase text-[#8290a3]">Available balance</div><div className="mt-2 text-xl font-bold text-emerald-400">KSh {balance.toLocaleString("en-KE", { minimumFractionDigits: 2 })}</div><p className="mt-4 text-[11px] leading-5 text-[#8290a3]">This wallet contains simulated funds only. Real deposits and withdrawals are not enabled.</p></div></>;
}
