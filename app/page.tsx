import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import Link from "next/link";

async function addExpense(formData: FormData) {
  "use server";

  const session = await auth();
  if (!session?.user?.id) return;

  const title = formData.get("title") as string;
  const amount = parseFloat(formData.get("amount") as string);

  if (!title || isNaN(amount)) return;

  await prisma.expense.create({
    data: {
      title,
      amount,
      userId: session.user.id,
    },
  });

  revalidatePath("/");
}

async function updateExpense(formData: FormData) {
  "use server";

  const session = await auth();
  if (!session?.user?.id) return;

  const id = formData.get("id") as string;
  const title = formData.get("title") as string;
  const amount = parseFloat(formData.get("amount") as string);

  if (!id || !title || isNaN(amount)) return;

  await prisma.expense.updateMany({
    where: {
      id,
      userId: session.user.id,
    },
    data: {
      title,
      amount,
    },
  });

  revalidatePath("/");
  redirect("/");
}

async function deleteExpense(formData: FormData) {
  "use server";

  const session = await auth();
  if (!session?.user?.id) return;

  const id = formData.get("id") as string;
  if (!id) return;

  await prisma.expense.deleteMany({
    where: {
      id,
      userId: session.user.id,
    },
  });

  revalidatePath("/");
}

async function logout() {
  "use server";
  await signOut({ redirectTo: "/login" });
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const params = await searchParams;
  const editId = params.edit;

  const expenses = await prisma.expense.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: { date: "desc" },
  });

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const expenseToEdit = editId
    ? expenses.find((e) => e.id === editId)
    : null;

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Expense Tracker</h1>
            <p className="text-sm text-slate-500">
              {session.user.name || session.user.email}
            </p>
          </div>

          <form action={logout}>
            <button
              type="submit"
              className="text-sm px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            >
              Logout
            </button>
          </form>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Total Card */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-6 text-white mb-8 shadow-lg shadow-indigo-200">
          <p className="text-blue-100 text-sm font-medium">Total Spent</p>
          <p className="text-3xl font-bold mt-1">₹{total.toFixed(2)}</p>
          <p className="text-blue-200 text-sm mt-2">
            {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
          </p>
        </div>

        {/* Edit Form */}
        {expenseToEdit ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Edit Expense</h2>

            <form action={updateExpense} className="space-y-4">
              <input type="hidden" name="id" value={expenseToEdit.id} />

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Title
                </label>
                <input
                  name="title"
                  defaultValue={expenseToEdit.title}
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Amount (₹)
                </label>
                <input
                  name="amount"
                  type="number"
                  step="0.01"
                  defaultValue={expenseToEdit.amount}
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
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
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Add New Expense</h2>

            <form action={addExpense} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  What did you spend on?
                </label>
                <input
                  name="title"
                  placeholder="e.g. Lunch, Uber, Shopping..."
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1">
                  Amount (₹)
                </label>
                <input
                  name="amount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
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
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-800">Recent Expenses</h2>
          </div>

          {expenses.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-slate-400 text-sm">No expenses yet</p>
              <p className="text-slate-400 text-sm mt-1">Add your first expense above</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {expenses.map((expense) => (
                <li
                  key={expense.id}
                  className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition"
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
                      ₹{expense.amount.toFixed(2)}
                    </p>

                    <div className="flex items-center gap-3">
                      <Link
                        href={`/?edit=${expense.id}`}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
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