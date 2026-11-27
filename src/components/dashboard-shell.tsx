"use client";

import { useState } from "react";
import {
  BarChart3,
  ChevronDown,
  MessageCircle,
  Moon,
  Minus,
  Plus,
  Sun,
  Trophy,
  WalletCards,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

const candles = [
  [49, 38, 55, 32], [55, 44, 62, 40], [62, 54, 68, 48], [68, 50, 74, 46],
  [74, 62, 78, 58], [78, 66, 84, 61], [84, 72, 90, 68], [90, 78, 96, 74],
  [96, 82, 102, 78], [102, 88, 108, 84], [108, 94, 114, 90], [114, 102, 120, 98],
];

export function DashboardShell() {
  const [mode, setMode] = useState<"demo" | "real">("demo");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [amount, setAmount] = useState(100);

  return (
    <main className={theme === "light" ? "theme-light" : ""}>
      <div className="min-h-screen bg-[#080d18] text-[#f5f7fa] transition-colors">
        <header className="h-[68px] border-b border-[#202b3d] bg-[#0d1422] px-4 md:px-6">
          <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-3">
            <BrandLogo />
            <div className="ml-auto hidden items-center rounded-md border border-[#27344a] p-1 sm:flex">
              <button onClick={() => setMode("real")} className={mode === "real" ? "mode-active" : "mode-button"}>Real</button>
              <button onClick={() => setMode("demo")} className={mode === "demo" ? "mode-active" : "mode-button"}>Demo</button>
            </div>
            <button className="icon-button" aria-label="Toggle theme" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <a href="#how-to-trade" className="hidden text-sm text-[#aab5c5] hover:text-white md:block">How to Trade</a>
            <button className="auth-button auth-login">Login</button>
            <button className="auth-button auth-register">Register</button>
          </div>
        </header>

        <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:h-[calc(100vh-68px)] lg:grid-cols-[minmax(0,1fr)_280px]">
          <section className="min-w-0 border-r border-[#202b3d]">
            <div className="flex h-[72px] items-center justify-between border-b border-[#202b3d] bg-[#101827] px-4 md:px-5">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.16em] text-[#8290a3]">Demo Balance <span className="size-1.5 rounded-full bg-emerald-400" /></div>
                <div className="mt-1 text-xl font-bold text-emerald-400">KSh 129,000.00</div>
              </div>
              <div className="flex items-center gap-2 rounded-md border border-[#27344a] px-3 py-2">
                <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#00c087]" />
                <span className="text-xs font-bold text-emerald-400">SIMULATED</span>
              </div>
            </div>

            <div className="relative h-[350px] overflow-hidden bg-[#0b1424] lg:h-[calc(100%-245px)]">
              <div className="absolute left-4 top-4 z-10 rounded-md border border-[#263246] bg-[#101827]/90 px-3 py-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#8290a3]">BTC / KES</div>
                <div className="mt-1 font-mono text-sm font-bold text-emerald-400">10,420.38</div>
              </div>
              <svg className="h-full w-full" viewBox="0 0 900 400" preserveAspectRatio="none" role="img" aria-label="Simulated market chart">
                <defs>
                  <pattern id="grid" width="75" height="50" patternUnits="userSpaceOnUse"><path d="M75 0H0V50" fill="none" stroke="#263246" strokeOpacity=".45" strokeWidth="1" /></pattern>
                  <linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#00c087" stopOpacity=".18"/><stop offset="1" stopColor="#00c087" stopOpacity="0"/></linearGradient>
                </defs>
                <rect width="900" height="400" fill="url(#grid)" />
                <path d="M0 320 C100 300 130 340 210 270 S330 290 390 220 S520 250 590 170 S710 190 900 90 L900 400 L0 400Z" fill="url(#area)" />
                {candles.map(([open, close, high, low], i) => {
                  const x = 35 + i * 72;
                  const green = close >= open;
                  const y = 400 - close * 1.05;
                  const height = Math.max(18, Math.abs(close - open) * 1.05);
                  return <g key={i}>
                    <line x1={x + 16} x2={x + 16} y1={400 - high * 1.05} y2={400 - low * 1.05} stroke={green ? "#00c087" : "#f04454"} strokeWidth="2" />
                    <rect x={x} y={y} width="32" height={height} rx="2" fill={green ? "#00c087" : "#f04454"} />
                  </g>;
                })}
              </svg>
              <div className="absolute bottom-3 left-4 rounded-md bg-[#101827]/80 px-2 py-1 text-[10px] text-[#8290a3]">SIMULATED DATA • NOT A LIVE MARKET FEED</div>
            </div>

            <div className="h-[173px] border-t border-[#202b3d] bg-[#101827] px-4 py-4 md:px-5">
              <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-bold">Trading Panel</h2><span className="text-xs text-[#8290a3]">KES</span></div>
              <div className="grid grid-cols-2 gap-3">
                <button className="buy-button">BUY</button>
                <button className="sell-button">SELL</button>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex items-center rounded-md border border-[#27344a] bg-[#151f30]">
                  <button className="amount-button" aria-label="Decrease amount" onClick={() => setAmount((v) => Math.max(50, v - 50))}><Minus size={15}/></button>
                  <div className="min-w-32 border-x border-[#27344a] px-3 py-2 text-center text-sm font-bold">KSh {amount.toLocaleString()}</div>
                  <button className="amount-button" aria-label="Increase amount" onClick={() => setAmount((v) => Math.min(50000, v + 50))}><Plus size={15}/></button>
                </div>
                <div className="hidden text-right sm:block"><div className="text-[10px] uppercase text-[#8290a3]">Stake</div><div className="mt-1 text-sm font-bold">KSh {amount.toFixed(2)}</div></div>
              </div>
            </div>
          </section>

          <aside className="hidden border-l border-[#202b3d] bg-[#0d1422] lg:block">
            <div className="border-b border-[#202b3d] p-4"><div className="flex items-center justify-between"><span className="text-xs font-bold text-[#8290a3]">MARKET</span><ChevronDown size={14} /></div></div>
            <div className="grid grid-cols-2 gap-px bg-[#202b3d]">
              {[["Trade",""],["Chat",""],["Top",""],["Wallet",""]].map(([label]) => <button key={label} className="flex h-20 flex-col items-center justify-center gap-2 bg-[#101827] text-xs text-[#aab5c5] hover:text-emerald-400">{label === "Trade" ? <BarChart3 size={20}/> : label === "Chat" ? <MessageCircle size={20}/> : label === "Top" ? <Trophy size={20}/> : <WalletCards size={20}/>} {label}</button>)}
            </div>
            <div className="p-4"><h3 className="text-xs font-bold text-[#8290a3]">TOP MOVERS</h3><div className="mt-3 space-y-2">{[["BTC/KES","+2.84%"],["ETH/KES","+1.16%"],["SOL/KES","-0.42%"]].map(([name,change])=> <div key={name} className="flex items-center justify-between rounded-md bg-[#151f30] px-3 py-2.5 text-xs"><span>{name}</span><span className={change.startsWith("+") ? "text-emerald-400" : "text-red-400"}>{change}</span></div>)}</div></div>
          </aside>
        </div>

        <nav className="fixed bottom-0 left-0 right-0 z-30 grid h-16 grid-cols-4 border-t border-[#263246] bg-[#0d1422] lg:hidden">
          {[ ["Trade",BarChart3], ["Chat",MessageCircle], ["Top",Trophy], ["Wallet",WalletCards] ].map(([label,Icon]) => { const NavIcon = Icon as typeof BarChart3; return <button key={String(label)} className="flex flex-col items-center justify-center gap-1 text-[10px] text-[#8290a3]"><NavIcon size={18}/>{String(label)}</button>; })}
        </nav>
      </div>
    </main>
  );
}
