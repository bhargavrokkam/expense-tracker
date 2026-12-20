"use client";

import { useState } from "react";
import CurrencySelector from "./CurrencySelector";
import Link from "next/link";

type Expense = {
  id: string;
  title: string;
  amount: number;
  date: string;
};

export default function Dashboard({
  expenses,
  total,
  thisMonthTotal,
  currentMonthName,
  userName,
  expenseToEdit,
}: {
  expenses: Expense[];
  total: number;
  thisMonthTotal: number;
  currentMonthName: string;
  userName: string;
  expenseToEdit: Expense | null;
}) {
  const [currency, setCurrency] = useState({
    code: "INR",
    symbol: "₹",
    rate: 1,
  });

  const format = (amount: number) =>
    `${currency.symbol}${(amount * currency.rate).toFixed(2)}`;

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-indigo-100">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-indigo-700">Expense Tracker</h1>
            <p className="text-sm text-slate-500">{userName}</p>
          </div>

          <div className="flex items-center gap-3">
            <CurrencySelector onCurrencyChange={setCurrency} />
            <form action="/api/auth/signout">
              <button
                type="submit"
                className="text-sm px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
            <p className="text-indigo-100 text-sm font-medium">This Month</p>
            <p className="text-3xl font-bold mt-1">{format(thisMonthTotal)}</p>
            <p className="text-indigo-200 text-sm mt-2">{currentMonthName}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-indigo-100 shadow-sm">
            <p className="text-slate-500 text-sm font-medium">All Time Total</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{format(total)}</p>
            <p className="text-slate-400 text-sm mt-2">
              {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
            </p>
          </div>
        </div>

        {/* Note: The rest of the forms + expense list stay in the server component for simplicity */}
        {/* We will keep add/edit/delete in page.tsx and only show the converted amounts here */}

        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-indigo-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-indigo-50">
            <h2 className="text-lg font-semibold text-slate-800">Recent Expenses</h2>
          </div>

          {expenses.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-slate-400 text-sm">No expenses yet</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {expenses.map((expense) => (
                <li
                  key={expense.id}
                  className="px-6 py-4 flex items-center justify-between hover:bg-indigo-50/50 transition"
                >
                  <div>
                    <p className="font-medium text-slate-800">{expense.title}</p>
                    <p className="text-sm text-slate-500 mt-0.5">
                      {new Date(expense.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-5">
                    <p className="font-semibold text-slate-800">
                      {format(expense.amount)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}