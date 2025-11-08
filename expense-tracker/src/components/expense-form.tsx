"use client";

import { useState } from "react";

export type ExpenseDraft = {
  date: string;
  category: string;
  description: string;
  amount: number;
};

type ExpenseFormProps = {
  onCreate: (draft: ExpenseDraft) => void;
  recentCategories: string[];
};

const emptyDraft = (): ExpenseDraft => ({
  date: new Date().toISOString().slice(0, 10),
  category: "",
  description: "",
  amount: 0,
});

export function ExpenseForm({ onCreate, recentCategories }: ExpenseFormProps) {
  const [draft, setDraft] = useState<ExpenseDraft>(emptyDraft);
  const [error, setError] = useState<string | null>(null);

  function handleInputChange<K extends keyof ExpenseDraft>(key: K, value: ExpenseDraft[K]) {
    setDraft((prev) => ({
      ...prev,
      [key]: key === "amount" && typeof value === "number" ? Number(value) : value,
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!draft.amount || Number.isNaN(draft.amount) || draft.amount <= 0) {
      setError("Add a positive amount");
      return;
    }

    if (!draft.category.trim()) {
      setError("Add a category");
      return;
    }

    setError(null);
    onCreate(draft);
    setDraft(emptyDraft());
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid w-full gap-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="flex w-full flex-col text-sm text-neutral-600">
          Date
          <input
            type="date"
            value={draft.date}
            onChange={(event) => handleInputChange("date", event.target.value)}
            className="mt-1 rounded-xl border border-neutral-200 px-3 py-2 text-base text-neutral-900 focus:border-neutral-900 focus:outline-none"
            required
          />
        </label>
        <label className="flex w-full flex-col text-sm text-neutral-600">
          Amount
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            value={draft.amount ? draft.amount.toString() : ""}
            onChange={(event) => handleInputChange("amount", Number(event.target.value))}
            className="mt-1 rounded-xl border border-neutral-200 px-3 py-2 text-base text-neutral-900 focus:border-neutral-900 focus:outline-none"
            placeholder="0.00"
            required
          />
        </label>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="flex w-full flex-col text-sm text-neutral-600">
          Category
          <input
            type="text"
            value={draft.category}
            onChange={(event) => handleInputChange("category", event.target.value)}
            list="categories"
            className="mt-1 rounded-xl border border-neutral-200 px-3 py-2 text-base text-neutral-900 focus:border-neutral-900 focus:outline-none"
            placeholder="Groceries, Transport…"
            required
          />
          <datalist id="categories">
            {recentCategories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </label>
        <label className="flex w-full flex-col text-sm text-neutral-600">
          Note
          <input
            type="text"
            value={draft.description}
            onChange={(event) => handleInputChange("description", event.target.value)}
            className="mt-1 rounded-xl border border-neutral-200 px-3 py-2 text-base text-neutral-900 focus:border-neutral-900 focus:outline-none"
            placeholder="Optional"
          />
        </label>
      </div>

      {error ? (
        <p className="text-sm font-medium text-rose-500" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex justify-end">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-300"
        >
          Add expense
        </button>
      </div>
    </form>
  );
}
