import type { Expense, Member } from "../types/expense";
import { getSettlements } from "./balances";

export function exportToPDF(
  members: Member[],
  expenses: Expense[],
  balances: Record<number, number>
): void {
  const settlements = getSettlements(balances, members);
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const currentDate = new Date().toLocaleDateString();

  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Expense Report - ${currentDate}</title>
        <style>
          @page { margin: 1in; size: letter; }
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
          h1 { color: #4F46E5; border-bottom: 3px solid #4F46E5; padding-bottom: 10px; margin-bottom: 30px; }
          h2 { color: #7C3AED; margin-top: 30px; margin-bottom: 15px; border-bottom: 1px solid #E5E7EB; padding-bottom: 5px; }
          .header-info { background: #F3F4F6; padding: 15px; border-radius: 8px; margin-bottom: 30px; }
          .summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px; }
          .summary-box { background: #F9FAFB; padding: 15px; border-radius: 8px; border: 1px solid #E5E7EB; }
          .summary-label { font-weight: bold; color: #6B7280; font-size: 12px; text-transform: uppercase; }
          .summary-value { font-size: 24px; font-weight: bold; color: #1F2937; margin-top: 5px; }
          .members-list { list-style: none; padding: 0; }
          .members-list li { background: #F9FAFB; padding: 10px 15px; margin-bottom: 8px; border-radius: 6px; display: flex; justify-content: space-between; align-items: center; }
          .member-name { font-weight: 500; }
          .balance { font-weight: bold; padding: 4px 8px; border-radius: 4px; }
          .balance.positive { color: #059669; background: #D1FAE5; }
          .balance.negative { color: #DC2626; background: #FEE2E2; }
          .balance.neutral { color: #6B7280; background: #F3F4F6; }
          .expense-item { background: #FFFFFF; border: 1px solid #E5E7EB; padding: 15px; margin-bottom: 10px; border-radius: 8px; page-break-inside: avoid; }
          .expense-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
          .expense-description { font-weight: 600; color: #1F2937; }
          .expense-amount { font-size: 18px; font-weight: bold; color: #059669; }
          .expense-details { font-size: 14px; color: #6B7280; }
          .settlement-item { background: #EDE9FE; border: 2px solid #7C3AED; padding: 15px; margin-bottom: 10px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; }
          .settlement-parties { font-size: 16px; }
          .settlement-amount { font-size: 20px; font-weight: bold; color: #7C3AED; }
          .arrow { color: #7C3AED; font-weight: bold; margin: 0 10px; }
          .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; color: #6B7280; font-size: 12px; }
          .no-data { color: #6B7280; font-style: italic; text-align: center; padding: 20px; background: #F9FAFB; border-radius: 8px; }
          @media print { body { padding: 0; } .expense-item, .settlement-item { page-break-inside: avoid; } }
        </style>
      </head>
      <body>
        <h1>Expense Split Report</h1>

        <div class="header-info">
          <div class="summary-grid">
            <div class="summary-box">
              <div class="summary-label">Total Members</div>
              <div class="summary-value">${members.length}</div>
            </div>
            <div class="summary-box">
              <div class="summary-label">Total Expenses</div>
              <div class="summary-value">$${totalExpenses.toFixed(2)}</div>
            </div>
            <div class="summary-box">
              <div class="summary-label">Number of Transactions</div>
              <div class="summary-value">${expenses.length}</div>
            </div>
            <div class="summary-box">
              <div class="summary-label">Report Date</div>
              <div class="summary-value">${currentDate}</div>
            </div>
          </div>
        </div>

        <h2>Group Members & Balances</h2>
        ${
          members.length > 0
            ? `
          <ul class="members-list">
            ${members
              .map((member) => {
                const balance = balances[member.id] ?? 0;
                const balanceClass =
                  balance > 0.01
                    ? "positive"
                    : balance < -0.01
                    ? "negative"
                    : "neutral";
                const balanceText = balance > 0.01 ? "+" : "";
                return `
                <li>
                  <span class="member-name">${member.name}</span>
                  <span class="balance ${balanceClass}">$${balanceText}${balance.toFixed(
                  2
                )}</span>
                </li>
              `;
              })
              .join("")}
          </ul>
        `
            : '<div class="no-data">No members added</div>'
        }

        <h2>Expense Details</h2>
        ${
          expenses.length > 0
            ? expenses
                .map((expense) => {
                  const payer = members.find((m) => m.id === expense.paidBy);
                  const splitMembers = expense.splitAmong
                    .map((id) => members.find((m) => m.id === id)?.name)
                    .filter(Boolean);
                  const splitAmount =
                    expense.amount / (expense.splitAmong.length || 1);
                  return `
            <div class="expense-item">
              <div class="expense-header">
                <span class="expense-description">${expense.description}</span>
                <span class="expense-amount">$${expense.amount.toFixed(
                  2
                )}</span>
              </div>
              <div class="expense-details">
                <div>Paid by: <strong>${payer?.name || "Unknown"}</strong></div>
                <div>Split among (${splitMembers.length}): ${splitMembers.join(
                    ", "
                  )}</div>
                <div>Each pays: <strong>$${splitAmount.toFixed(
                  2
                )}</strong></div>
              </div>
            </div>
          `;
                })
                .join("")
            : '<div class="no-data">No expenses recorded</div>'
        }

        <h2>Settlement Summary</h2>
        ${
          settlements.length > 0
            ? settlements
                .map(
                  (settlement) => `
          <div class="settlement-item">
            <div class="settlement-parties">
              <strong>${settlement.from.name}</strong>
              <span class="arrow">→</span>
              <strong>${settlement.to.name}</strong>
            </div>
            <div class="settlement-amount">$${settlement.amount.toFixed(
              2
            )}</div>
          </div>
        `
                )
                .join("")
            : '<div class="no-data">All accounts are settled!</div>'
        }

        <div class="footer">
          <p>Generated by Expense Splitter App on ${new Date().toLocaleString()}</p>
          <p>This report contains all expense and settlement information for your group.</p>
        </div>
      </body>
      </html>
    `);

  printWindow.document.close();
  printWindow.onload = function () {
    printWindow.print();
  };
}
