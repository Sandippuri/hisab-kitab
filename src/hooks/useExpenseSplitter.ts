import { useEffect, useState } from "react";
import type {
  Expense,
  Member,
  NewExpenseDraft,
  Settlement,
} from "../types/expense";
import { calculateBalances, getSettlements } from "../utils/balances";
import { exportToPDF as exportToPDFUtil } from "../utils/exportPdf";

// sessionStorage helpers and keys
const STORAGE_KEYS = {
  members: "hk_members",
  expenses: "hk_expenses",
  newMemberName: "hk_newMemberName",
  newExpense: "hk_newExpense",
  showAddExpense: "hk_showAddExpense",
} as const;

const isClient = typeof window !== "undefined";

function fromSession<T>(key: string, fallback: T): T {
  if (!isClient) return fallback;
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function toSession<T>(key: string, value: T): void {
  if (!isClient) return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore write errors
  }
}

export function useExpenseSplitter() {
  // Initialize from sessionStorage
  const [members, setMembers] = useState<Member[]>(() =>
    fromSession<Member[]>(STORAGE_KEYS.members, [])
  );
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    fromSession<Expense[]>(STORAGE_KEYS.expenses, [])
  );
  const [newMemberName, setNewMemberName] = useState<string>(() =>
    fromSession<string>(STORAGE_KEYS.newMemberName, "")
  );
  const [newExpense, setNewExpense] = useState<NewExpenseDraft>(() =>
    fromSession<NewExpenseDraft>(STORAGE_KEYS.newExpense, {
      description: "",
      amount: "",
      paidBy: null,
      splitAmong: [],
    })
  );
  const [balances, setBalances] = useState<Record<number, number>>({});
  const [showAddExpense, setShowAddExpense] = useState<boolean>(() =>
    fromSession<boolean>(STORAGE_KEYS.showAddExpense, false)
  );

  // Persist to sessionStorage on changes
  useEffect(() => {
    toSession(STORAGE_KEYS.members, members);
  }, [members]);

  useEffect(() => {
    toSession(STORAGE_KEYS.expenses, expenses);
  }, [expenses]);

  useEffect(() => {
    toSession(STORAGE_KEYS.newMemberName, newMemberName);
  }, [newMemberName]);

  useEffect(() => {
    toSession(STORAGE_KEYS.newExpense, newExpense);
  }, [newExpense]);

  useEffect(() => {
    toSession(STORAGE_KEYS.showAddExpense, showAddExpense);
  }, [showAddExpense]);

  // Recalculate balances when members/expenses change
  useEffect(() => {
    setBalances(calculateBalances(members, expenses));
  }, [members, expenses]);

  const addMember = (): void => {
    if (newMemberName.trim()) {
      const newMember: Member = {
        id: Date.now(),
        name: newMemberName.trim(),
      };
      setMembers((prev) => [...prev, newMember]);
      setNewMemberName("");
    }
  };

  const removeMember = (id: number): void => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setExpenses((prev) =>
      prev
        .filter((e) => e.paidBy !== id)
        .map((e) => ({
          ...e,
          splitAmong: e.splitAmong.filter((mid) => mid !== id),
        }))
    );
  };

  const toggleMemberInSplit = (memberId: number): void => {
    setNewExpense((prev) => ({
      ...prev,
      splitAmong: prev.splitAmong.includes(memberId)
        ? prev.splitAmong.filter((id) => id !== memberId)
        : [...prev.splitAmong, memberId],
    }));
  };

  const handleSelectAll = (): void => {
    setNewExpense((prev) => {
      if (prev.splitAmong.length === members.length) {
        return { ...prev, splitAmong: [] };
      }
      return { ...prev, splitAmong: members.map((m) => m.id) };
    });
  };

  const addExpense = (): void => {
    if (
      newExpense.description.trim() &&
      newExpense.amount.trim() &&
      newExpense.paidBy !== null &&
      newExpense.splitAmong.length > 0
    ) {
      const expense: Expense = {
        id: Date.now(),
        description: newExpense.description.trim(),
        amount: parseFloat(newExpense.amount),
        paidBy: newExpense.paidBy,
        splitAmong: [...newExpense.splitAmong],
      };
      setExpenses((prev) => [...prev, expense]);
      setNewExpense({
        description: "",
        amount: "",
        paidBy: null,
        splitAmong: [],
      });
      setShowAddExpense(false);
    }
  };

  const deleteExpense = (id: number): void => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const settlements = (): Settlement[] => getSettlements(balances, members);

  const exportToPDF = (): void => {
    exportToPDFUtil(members, expenses, balances);
  };

  return {
    // state
    members,
    expenses,
    newMemberName,
    newExpense,
    balances,
    showAddExpense,

    // setters
    setNewMemberName,
    setNewExpense,
    setShowAddExpense,

    // actions
    addMember,
    removeMember,
    toggleMemberInSplit,
    handleSelectAll,
    addExpense,
    deleteExpense,
    getSettlements: settlements,
    exportToPDF,
  };
}
