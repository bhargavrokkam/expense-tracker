"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import CurrencySelector from "./CurrencySelector";

type Expense = {
  id: string;
  title: string;
  amount: number;
  date: string;
};

const currencies = [
  { code: "INR", symbol: "₹", rate: 1 },
  { code: "USD", symbol: "$", rate: 0.012 },
  { code: "EUR", symbol: "€", rate: 0.011 },
  { code: "GBP", symbol: "£", rate: 0.0095 },
  { code: "AED", symbol: "د.إ", rate: 0.044 },
  { code: "SGD", symbol: "S$", rate: 0.016 },
];

export default function GuestDashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [currency, setCurrency] = useState(currencies[0]);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("guest-expenses");
    if (saved) {
      setExpenses(JSON.parse(saved));
    }
  }, []);

  // Save to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem("guest-expenses", JSON.stringify(expenses));
  }, [expenses]);

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const now = new Date();
  const thisMonthTotal = expenses
    .filter((e) => {
      const d = new Date(e.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, e) => sum + e.amount, 0);

  const format = (value: number) =>
    `${currency.symbol}${(value * currency.rate).toFixed(2)}`;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title || !amount) return;

    if (editId) {
      setExpenses((prev) =>
        prev.map((exp) =>
          exp.id === editId
            ? { ...exp, title, amount: parseFloat(amount) }
            : exp
        )
      );
      setEditId(null);
    } else {
      const newExpense: Expense = {
        id: Date.now().toString(),
        title,
        amount: parseFloat(amount),
        date: new Date().toISOString(),
      };
      setExpenses([newExpense, ...expenses]);
    }

    setTitle("");
    setAmount("");
  }

  function handleEdit(expense: Expense) {
    setEditId(expense.id);
    setTitle(expense.title);
    setAmount(expense.amount.toString());
  }

  function handleDelete(id: string) {
    setExpenses(expenses.filter((e) => e.id !== id));
  }

  return (
    <main className="min-h-screen">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-indigo-100">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-indigo-700">Expense Tracker</h1>
            <p className="text-sm text-amber-600 font-medium">Guest Mode</p>
          </div>

          <div className="flex items-center gap-3">
            <CurrencySelector />
            <Link
              href="/login"
              className="text-sm px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Warning Banner */}
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 mb-6 text-sm">
          You are using <strong>Guest Mode</strong>. Your expenses are saved only in this browser.
          <Link href="/login" className="underline ml-1 font-medium">
            Login
          </Link>{" "}
          to save them permanently.
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
            <p className="text-indigo-100 text-sm font-medium">This Month</p>
            <p className="text-3xl font-bold mt-1">{format(thisMonthTotal)}</p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-indigo-100 shadow-sm">
            <p className="text-slate-500 text-sm font-medium">All Time Total</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{format(total)}</p>
          </div>
        </div>

        {/* Add / Edit Form */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-indigo-100 p-6 mb-8">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            {editId ? "Edit Expense" : "Add New Expense"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What did you spend on?"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number"
              step="0.01"
              placeholder="Amount"
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              required
            />
            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-medium"
              >
                {editId ? "Update" : "Add Expense"}
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditId(null);
                    setTitle("");
                    setAmount("");
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl font-medium"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Expense List */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-indigo-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-indigo-50">
            <h2 className="text-lg font-semibold text-slate-800">Recent Expenses</h2>
          </div>

          {expenses.length === 0 ? (
            <div className="px-6 py-12 text-center text-slate-400 text-sm">
              No expenses yet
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
                    <button
                      onClick={() => handleEdit(expense)}
                      className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="text-sm text-red-500 hover:text-red-600 font-medium"
                    >
                      Delete
                    </button>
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