import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import Link from "next/link";

const GUEST_USER_ID = "cmxyl3li80000tlkck50rohx2";

const currencies = [
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "KRW", symbol: "₩", name: "South Korean Won" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "MYR", symbol: "RM", name: "Malaysian Ringgit" },
  { code: "THB", symbol: "฿", name: "Thai Baht" },
  { code: "IDR", symbol: "Rp", name: "Indonesian Rupiah" },
  { code: "PHP", symbol: "₱", name: "Philippine Peso" },
  { code: "VND", symbol: "₫", name: "Vietnamese Dong" },
  { code: "PKR", symbol: "Rs", name: "Pakistani Rupee" },
  { code: "BDT", symbol: "৳", name: "Bangladeshi Taka" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
  { code: "SAR", symbol: "﷼", name: "Saudi Riyal" },
];

function getCurrencySymbol(code: string) {
  return currencies.find((c) => c.code === code)?.symbol || code;
}

async function addExpense(formData: FormData) {
  "use server";

  const session = await auth();
  const userId = session?.user?.id || GUEST_USER_ID;

  const title = formData.get("title") as string;
  const amount = parseFloat(formData.get("amount") as string);
  const currency = formData.get("currency") as string;

  if (!title || isNaN(amount) || !currency) return;

  await prisma.expense.create({
    data: {
      title,
      amount,
      currency,
      userId,
    },
  });

  revalidatePath("/");
}

async function updateExpense(formData: FormData) {
  "use server";

  const session = await auth();
  const userId = session?.user?.id || GUEST_USER_ID;

  const id = formData.get("id") as string;
  const title = formData.get("title") as string;
  const amount = parseFloat(formData.get("amount") as string);
  const currency = formData.get("currency") as string;

  if (!id || !title || isNaN(amount) || !currency) return;

  await prisma.expense.updateMany({
    where: {
      id,
      userId,
    },
    data: {
      title,
      amount,
      currency,
    },
  });

  revalidatePath("/");
  redirect("/");
}

async function deleteExpense(formData: FormData) {
  "use server";

  const session = await auth();
  const userId = session?.user?.id || GUEST_USER_ID;

  const id = formData.get("id") as string;
  if (!id) return;

  await prisma.expense.deleteMany({
    where: {
      id,
      userId,
    },
  });

  revalidatePath("/");
}

async function logout() {
  "use server";
  await signOut({ redirectTo: "/" });
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;
  const editId = params.edit;

  const userId = session?.user?.id || GUEST_USER_ID;

  const expenses = await prisma.expense.findMany({
    where: { userId },
    orderBy: { date: "desc" },
  });

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const expenseToEdit = editId
    ? expenses.find((e) => e.id === editId)
    : null;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/40">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-indigo-100">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-indigo-800">Expense Tracker</h1>
            <p className="text-sm text-slate-500">
              {session?.user
                ? session.user.name || session.user.email
                : "Using as Guest"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {session?.user ? (
              <form action={logout}>
                <button
                  type="submit"
                  className="text-sm px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition"
                >
                  Logout
                </button>
              </form>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm px-4 py-2 rounded-xl text-indigo-700 hover:bg-indigo-50 transition"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="text-sm px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Total Card */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 text-white mb-8 shadow-lg shadow-indigo-200">
          <p className="text-indigo-100 text-sm font-medium">Total Spent</p>
          <p className="text-3xl font-bold mt-1">₹{total.toFixed(2)}</p>
          <p className="text-indigo-200 text-sm mt-2">
            {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
            {!session?.user && " (Guest mode)"}
          </p>
        </div>

        {/* Edit Form */}
        {expenseToEdit ? (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-indigo-100 p-6 mb-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Edit Expense</h2>

            <form action={updateExpense} className="space-y-4">
              <input type="hidden" name="id" value={expenseToEdit.id} />

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Title</label>
                <input
                  name="title"
                  defaultValue={expenseToEdit.title}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Amount</label>
                <input
                  name="amount"
                  type="number"
                  step="0.01"
                  defaultValue={expenseToEdit.amount}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Currency</label>
                <select
                  name="currency"
                  defaultValue={expenseToEdit.currency}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  required
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.symbol} {c.code} – {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-medium transition"
                >
                  Update
                </button>
                <Link
                  href="/"
                  className="flex-1 text-center bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl font-medium transition"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        ) : (
          /* Add Expense Form */
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-indigo-100 p-6 mb-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Add New Expense</h2>

            <form action={addExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  What did you spend on?
                </label>
                <input
                  name="title"
                  placeholder="e.g. Lunch, Uber, Shopping..."
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Amount</label>
                <input
                  name="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">Currency</label>
                <select
                  name="currency"
                  defaultValue="INR"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  required
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.symbol} {c.code} – {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl font-medium transition shadow-md shadow-indigo-100"
              >
                Add Expense
              </button>
            </form>
          </div>
        )}

        {/* Expense List */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-indigo-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-indigo-50">
            <h2 className="text-lg font-semibold text-slate-800">Recent Expenses</h2>
          </div>

          {expenses.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-slate-400 text-sm">No expenses yet</p>
              <p className="text-slate-400 text-sm mt-1">Add your first expense above</p>
            </div>
          ) : (
            <ul className="divide-y divide-indigo-50">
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
                      {getCurrencySymbol(expense.currency)}
                      {expense.amount.toFixed(2)}
                    </p>

                    <div className="flex items-center gap-3">
                      <Link
                        href={`/?edit=${expense.id}`}
                        className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                      >
                        Edit
                      </Link>

                      <form action={deleteExpense}>
                        <input type="hidden" name="id" value={expense.id} />
                        <button
                          type="submit"
                          className="text-sm text-red-500 hover:text-red-600 font-medium"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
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