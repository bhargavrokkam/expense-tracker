"use client";

import { useRouter, useSearchParams } from "next/navigation";

const currencies = [
  { code: "INR", symbol: "₹", rate: 1 },
  { code: "USD", symbol: "$", rate: 0.012 },
  { code: "EUR", symbol: "€", rate: 0.011 },
  { code: "GBP", symbol: "£", rate: 0.0095 },
  { code: "AED", symbol: "د.إ", rate: 0.044 },
  { code: "SGD", symbol: "S$", rate: 0.016 },
];

export default function CurrencySelector() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get("currency") || "INR";

  function handleChange(code: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("currency", code);
    router.push(`?${params.toString()}`);
  }

  return (
    <select
      value={current}
      onChange={(e) => handleChange(e.target.value)}
      className="text-sm border border-indigo-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-400"
    >
      {currencies.map((c) => (
        <option key={c.code} value={c.code}>
          {c.symbol} {c.code}
        </option>
      ))}
    </select>
  );
}