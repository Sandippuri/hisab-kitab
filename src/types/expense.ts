export type Member = {
  id: number;
  name: string;
};

export type Expense = {
  id: number;
  description: string;
  amount: number;
  paidBy: number;
  splitAmong: number[];
};

export type NewExpenseDraft = {
  description: string;
  amount: string; // input string, parsed on save
  paidBy: number | null;
  splitAmong: number[];
};

export type Settlement = {
  from: Member;
  to: Member;
  amount: number;
};
