import React from "react";
import {
  Plus,
  Trash2,
  Users,
  DollarSign,
  X,
  Calculator,
  FileText,
} from "lucide-react";
import { useExpenseSplitter } from "../hooks/useExpenseSplitter";

const ExpenseSplitter: React.FC = () => {
  const {
    members,
    expenses,
    newMemberName,
    newExpense,
    balances,
    showAddExpense,
    setNewMemberName,
    setNewExpense,
    setShowAddExpense,
    addMember,
    removeMember,
    toggleMemberInSplit,
    handleSelectAll,
    addExpense,
    deleteExpense,
    getSettlements,
    exportToPDF,
  } = useExpenseSplitter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 mb-2">
                Expense Splitter
              </h1>
              <p className="text-gray-600">
                Split expenses fairly among your group
              </p>
            </div>
            <button
              onClick={exportToPDF}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <FileText className="w-5 h-5" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Members Section */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <Users className="w-6 h-6 text-indigo-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-800">
                Group Members
              </h2>
            </div>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newMemberName}
                onChange={(e) => setNewMemberName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addMember();
                }}
                placeholder="Enter member name"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={addMember}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="font-medium text-gray-700">
                    {member.name}
                  </span>
                  <button
                    onClick={() => removeMember(member.id)}
                    className="text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {members.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  No members added yet
                </p>
              )}
            </div>
          </div>

          {/* Expenses Section */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <DollarSign className="w-6 h-6 text-green-600 mr-2" />
                <h2 className="text-xl font-semibold text-gray-800">
                  Expenses
                </h2>
              </div>
              <button
                onClick={() => setShowAddExpense(!showAddExpense)}
                className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                {showAddExpense ? "Cancel" : "Add Expense"}
              </button>
            </div>

            {showAddExpense && (
              <div className="mb-4 p-4 bg-green-50 rounded-lg">
                <input
                  type="text"
                  value={newExpense.description}
                  onChange={(e) =>
                    setNewExpense((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Description"
                  className="w-full px-3 py-2 mb-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <input
                  type="number"
                  value={newExpense.amount}
                  onChange={(e) =>
                    setNewExpense((prev) => ({
                      ...prev,
                      amount: e.target.value,
                    }))
                  }
                  placeholder="Amount (NPR)"
                  step="0.01"
                  className="w-full px-3 py-2 mb-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <select
                  value={newExpense.paidBy ?? ""}
                  onChange={(e) =>
                    setNewExpense((prev) => ({
                      ...prev,
                      paidBy: e.target.value
                        ? parseInt(e.target.value, 10)
                        : null,
                    }))
                  }
                  className="w-full px-3 py-2 mb-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="">Who paid?</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>

                <div className="mb-2">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-gray-700">
                      Split among:
                    </p>
                    <label className="flex items-center text-sm text-indigo-600 hover:text-indigo-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={
                          members.length > 0 &&
                          newExpense.splitAmong.length === members.length
                        }
                        onChange={handleSelectAll}
                        className="mr-1 text-indigo-600 focus:ring-indigo-500"
                      />
                      Select All
                    </label>
                  </div>
                  <div className="space-y-1 max-h-32 overflow-y-auto bg-white rounded p-2">
                    {members.map((member) => (
                      <label
                        key={member.id}
                        className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={newExpense.splitAmong.includes(member.id)}
                          onChange={() => toggleMemberInSplit(member.id)}
                          className="mr-2 text-green-600 focus:ring-green-500"
                        />
                        <span className="text-gray-700">{member.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  onClick={addExpense}
                  className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Add Expense
                </button>
              </div>
            )}

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {expenses.map((expense) => {
                const payer = members.find((m) => m.id === expense.paidBy);
                const splitMembers = expense.splitAmong
                  .map((id) => members.find((m) => m.id === id)?.name)
                  .filter(Boolean) as string[];

                return (
                  <div
                    key={expense.id}
                    className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">
                          {expense.description}
                        </p>
                        <p className="text-sm text-gray-600">
                          NPR.{expense.amount.toFixed(2)} paid by{" "}
                          {payer?.name || "Unknown"}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Split: {splitMembers.join(", ")}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteExpense(expense.id)}
                        className="text-red-500 hover:text-red-700 transition-colors ml-2"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
              {expenses.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  No expenses added yet
                </p>
              )}
            </div>
          </div>

          {/* Balance & Settlements Section */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center mb-4">
              <Calculator className="w-6 h-6 text-purple-600 mr-2" />
              <h2 className="text-xl font-semibold text-gray-800">Balances</h2>
            </div>

            <div className="space-y-2 mb-6">
              {members.map((member) => {
                const balance = balances[member.id] ?? 0;
                const isPositive = balance > 0.01;
                const isNegative = balance < -0.01;

                return (
                  <div
                    key={member.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <span className="font-medium text-gray-700">
                      {member.name}
                    </span>
                    <span
                      className={`font-bold ${
                        isPositive
                          ? "text-green-600"
                          : isNegative
                          ? "text-red-600"
                          : "text-gray-600"
                      }`}
                    >
                      {isPositive ? "+" : ""}
                      {balance.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Settlements</h3>
              <div className="space-y-2">
                {getSettlements().map((settlement, index) => (
                  <div key={index} className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">
                        {settlement.from.name}
                      </span>
                      {" → "}
                      <span className="font-medium">{settlement.to.name}</span>
                    </p>
                    <p className="text-lg font-bold text-purple-600">
                      NPR.{settlement.amount.toFixed(2)}
                    </p>
                  </div>
                ))}
                {getSettlements().length === 0 && (
                  <p className="text-gray-500 text-center py-4">
                    No settlements needed
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseSplitter;
