import type { Expense, Member, Settlement } from "../types/expense";

export function calculateBalances(
  members: Member[],
  expenses: Expense[]
): Record<number, number> {
  const newBalances: Record<number, number> = {};
  members.forEach((m) => {
    newBalances[m.id] = 0;
  });

  expenses.forEach((expense) => {
    const splitCount = expense.splitAmong.length || 1;
    const splitAmount = expense.amount / splitCount;

    if (newBalances[expense.paidBy] !== undefined) {
      newBalances[expense.paidBy] += expense.amount;
    }

    expense.splitAmong.forEach((memberId) => {
      if (newBalances[memberId] !== undefined) {
        newBalances[memberId] -= splitAmount;
      }
    });
  });

  return newBalances;
}

export function getSettlements(
  balances: Record<number, number>,
  members: Member[]
): Settlement[] {
  const settlements: Settlement[] = [];
  const creditors: { member: Member; amount: number }[] = [];
  const debtors: { member: Member; amount: number }[] = [];

  Object.entries(balances).forEach(([memberIdStr, balance]) => {
    const memberId = parseInt(memberIdStr, 10);
    const member = members.find((m) => m.id === memberId);
    if (!member) return;

    if (balance > 0.01) {
      creditors.push({ member, amount: balance });
    } else if (balance < -0.01) {
      debtors.push({ member, amount: Math.abs(balance) });
    }
  });

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  let i = 0;
  let j = 0;
  while (i < creditors.length && j < debtors.length) {
    const amt = Math.min(creditors[i].amount, debtors[j].amount);
    if (amt > 0.01) {
      settlements.push({
        from: debtors[j].member,
        to: creditors[i].member,
        amount: amt,
      });
    }
    creditors[i].amount -= amt;
    debtors[j].amount -= amt;

    if (creditors[i].amount < 0.01) i++;
    if (debtors[j].amount < 0.01) j++;
  }

  return settlements;
}
