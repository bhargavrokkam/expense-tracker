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

  // Only allow updating own expenses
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

  // Protect the page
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
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">Expense Tracker</h1>
            <p className="text-gray-600">
              Welcome, {session.user.name || session.user.email}
            </p>
          </div>

          <form action={logout}>
            <button
              type="submit"
              className="text-sm bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-lg"
            >
              Logout
            </button>
          </form>
        </div>

        <p className="text-gray-600 mb-8">Total spent: ₹{total.toFixed(2)}</p>

        {/* Edit Form */}
        {expenseToEdit ? (
          <form
            action={updateExpense}
            className="bg-yellow-50 border border-yellow-200 p-6 rounded-xl shadow mb-8 space-y-4"
          >
            <h2 className="text-xl font-semibold">Edit Expense</h2>

            <input type="hidden" name="id" value={expenseToEdit.id} />

            <input
              name="title"
              defaultValue={expenseToEdit.title}
              className="w-full border rounded-lg px-3 py-2"
              required
            />

            <input
              name="amount"
              type="number"
              step="0.01"
              defaultValue={expenseToEdit.amount}
              className="w-full border rounded-lg px-3 py-2"
              required
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
              >
                Update Expense
              </button>

              <Link
                href="/"
                className="flex-1 text-center bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </Link>
            </div>
          </form>
        ) : (
          /* Add Expense Form */
          <form
            action={addExpense}
            className="bg-white p-6 rounded-xl shadow mb-8 space-y-4"
          >
            <h2 className="text-xl font-semibold">Add New Expense</h2>

            <input
              name="title"
              placeholder="What did you spend on?"
              className="w-full border rounded-lg px-3 py-2"
              required
            />

            <input
              name="amount"
              type="number"
              step="0.01"
              placeholder="Amount"
              className="w-full border rounded-lg px-3 py-2"
              required
            />

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
            >
              Add Expense
            </button>
          </form>
        )}

        {/* Expense List */}
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <h2 className="text-xl font-semibold p-4 border-b">Recent Expenses</h2>

          {expenses.length === 0 ? (
            <p className="p-6 text-gray-500">No expenses yet. Add your first one!</p>
          ) : (
            <ul>
              {expenses.map((expense) => (
                <li
                  key={expense.id}
                  className="flex justify-between items-center p-4 border-b"
                >
                  <div>
                    <p className="font-medium">{expense.title}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(expense.date).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <p className="font-semibold text-red-600">
                      ₹{expense.amount.toFixed(2)}
                    </p>

                    <Link
                      href={`/?edit=${expense.id}`}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Edit
                    </Link>

                    <form action={deleteExpense}>
                      <input type="hidden" name="id" value={expense.id} />
                      <button
                        type="submit"
                        className="text-sm text-red-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </form>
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