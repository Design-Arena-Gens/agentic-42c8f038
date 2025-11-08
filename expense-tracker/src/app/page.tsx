"use client";

import { ExpenseForm, type ExpenseDraft } from "@/components/expense-form";
import { ExpenseList } from "@/components/expense-list";
import { type Expense } from "@/types/expense";
import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "agentic-expense-tracker:v1";

type Totals = {
  today: number;
  week: number;
  month: number;
  overall: number;
};

const currencyFormatter = new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

const now = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const startOfWeek = (reference: Date) => {
  const date = new Date(reference);
  const day = date.getDay();
  const diff = day === 0 ? 6 : day - 1; // start on Monday
  date.setDate(date.getDate() - diff);
  date.setHours(0, 0, 0, 0);
  return date;
};

const endOfWeek = (reference: Date) => {
  const start = startOfWeek(reference);
  const date = new Date(start);
  date.setDate(start.getDate() + 6);
  date.setHours(23, 59, 59, 999);
  return date;
};

const startOfMonth = (reference: Date) => {
  const date = new Date(reference.getFullYear(), reference.getMonth(), 1);
  date.setHours(0, 0, 0, 0);
  return date;
};

const endOfMonth = (reference: Date) => {
  const date = new Date(reference.getFullYear(), reference.getMonth() + 1, 0);
  date.setHours(23, 59, 59, 999);
  return date;
};

const toDate = (isoDate: string) => new Date(`${isoDate}T00:00:00`);

const createId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `expense-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const hasHydratedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed: Expense[] = JSON.parse(stored);
        startTransition(() => {
          setExpenses(parsed);
        });
      } catch (error) {
        console.error("Unable to parse stored expenses", error);
      }
    }
    hasHydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !hasHydratedRef.current) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses]);

  const handleCreate = useCallback((draft: ExpenseDraft) => {
    setExpenses((prev) => {
      const next: Expense = {
        id: createId(),
        amount: Number(draft.amount),
        category: draft.category.trim(),
        description: draft.description.trim(),
        date: draft.date,
        createdAt: new Date().toISOString(),
      };
      return [next, ...prev];
    });
  }, []);

  const handleDelete = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
  }, []);

  const handleClear = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }

    const shouldClear = window.confirm(
      "Remove all expenses? This cannot be undone."
    );
    if (shouldClear) {
      setExpenses([]);
    }
  }, []);

  const totals = useMemo<Totals>(() => {
    const current = now();
    const weekStart = startOfWeek(current);
    const weekEnd = endOfWeek(current);
    const monthStart = startOfMonth(current);
    const monthEnd = endOfMonth(current);

    return expenses.reduce<Totals>(
      (acc, expense) => {
        const expenseDate = toDate(expense.date);
        const amount = expense.amount;

        if (expenseDate.getTime() === current.getTime()) {
          acc.today += amount;
        }
        if (expenseDate >= weekStart && expenseDate <= weekEnd) {
          acc.week += amount;
        }
        if (expenseDate >= monthStart && expenseDate <= monthEnd) {
          acc.month += amount;
        }
        acc.overall += amount;
        return acc;
      },
      { today: 0, week: 0, month: 0, overall: 0 }
    );
  }, [expenses]);

  const recentCategories = useMemo(() => {
    const seen = new Set<string>();
    const unique: string[] = [];
    for (const expense of expenses) {
      const value = expense.category.trim();
      if (!value || seen.has(value)) {
        continue;
      }
      seen.add(value);
      unique.push(value);
      if (unique.length >= 6) {
        break;
      }
    }
    return unique;
  }, [expenses]);

  return (
    <div className="min-h-screen bg-neutral-100 font-sans text-neutral-900">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
        <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">Daily expenses</h1>
            <p className="mt-2 max-w-xl text-sm text-neutral-500">
              Log what you spend, keep totals for today, this week, and the current month. Data
              stays on this device.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="self-start rounded-xl border border-neutral-200 px-4 py-2 text-xs font-medium uppercase tracking-wide text-neutral-400 transition hover:border-neutral-900 hover:text-neutral-900 sm:self-auto"
          >
            Clear history
          </button>
        </header>

        <section className="grid gap-4 sm:grid-cols-4">
          <StatCard label="Today" value={totals.today} />
          <StatCard label="This week" value={totals.week} />
          <StatCard label="This month" value={totals.month} />
          <StatCard label="All time" value={totals.overall} />
        </section>

        <ExpenseForm onCreate={handleCreate} recentCategories={recentCategories} />

        <ExpenseList expenses={expenses} onDelete={handleDelete} />
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
      <p className="text-xs uppercase tracking-wide text-neutral-400">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-neutral-900">
        {currencyFormatter.format(value)}
      </p>
    </div>
  );
}
