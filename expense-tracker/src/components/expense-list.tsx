"use client";

import { useMemo } from "react";
import { Expense } from "@/types/expense";

type ExpenseListProps = {
  expenses: Expense[];
  onDelete: (id: string) => void;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);
}

function formatDisplayDate(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00`);
  return new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function ExpenseList({ expenses, onDelete }: ExpenseListProps) {
  const groups = useMemo(() => {
    const grouped = expenses.reduce<Record<string, Expense[]>>((acc, expense) => {
      acc[expense.date] = acc[expense.date] ? [...acc[expense.date], expense] : [expense];
      return acc;
    }, {});

    return Object.entries(grouped)
      .map(([date, items]) => ({
        date,
        total: items.reduce((sum, expense) => sum + expense.amount, 0),
        items: items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses]);

  if (expenses.length === 0) {
    return (
      <div className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-200 bg-neutral-50 p-10 text-center text-neutral-500">
        <p className="text-base font-medium">No expenses yet</p>
        <p className="text-sm">Add your first expense to start tracking.</p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4">
      {groups.map((group) => (
        <section key={group.date} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <header className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wide text-neutral-400">{group.date}</p>
              <p className="text-lg font-semibold text-neutral-900">{formatDisplayDate(group.date)}</p>
            </div>
            <p className="text-base font-medium text-neutral-700">{formatCurrency(group.total)}</p>
          </header>
          <ul className="mt-4 flex flex-col divide-y divide-neutral-100">
            {group.items.map((expense) => (
              <li key={expense.id} className="flex items-center justify-between py-3">
                <div className="flex flex-col">
                  <p className="text-sm font-medium text-neutral-900">{expense.category}</p>
                  {expense.description ? (
                    <p className="text-sm text-neutral-500">{expense.description}</p>
                  ) : null}
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-sm font-medium text-neutral-700">{formatCurrency(expense.amount)}</p>
                  <button
                    type="button"
                    onClick={() => onDelete(expense.id)}
                    className="text-xs font-medium uppercase tracking-wide text-neutral-400 transition hover:text-rose-500"
                    aria-label="Delete expense"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
