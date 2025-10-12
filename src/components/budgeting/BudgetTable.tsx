'use client';

import { useState } from 'react';
import { Edit2, Check, X, TrendingUp, TrendingDown, Home, Car, Utensils, Zap, Heart, Shield, PiggyBank, Dumbbell, Tv, ShoppingBag, Repeat, LucideIcon } from 'lucide-react';
import { BudgetCategory } from '@/types';
import { useUpdateCategoryBudget } from '@/hooks/useBudgeting';

interface BudgetTableProps {
  categories: BudgetCategory[];
  totalIncome: number;
}

const iconMap: Record<string, LucideIcon> = {
  'home': Home,
  'car': Car,
  'utensils': Utensils,
  'bolt': Zap,
  'heart': Heart,
  'shield': Shield,
  'piggy-bank': PiggyBank,
  'dumbbell': Dumbbell,
  'tv': Tv,
  'shopping-bag': ShoppingBag,
  'repeat': Repeat,
};

export function BudgetTable({ categories, totalIncome }: BudgetTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  
  const updateCategoryBudget = useUpdateCategoryBudget();

  const handleEdit = (category: BudgetCategory) => {
    setEditingId(category.id);
    setEditValue(category.budgetedAmount.toString());
  };

  const handleSave = async (categoryId: string) => {
    const amount = parseFloat(editValue);
    
    if (isNaN(amount) || amount < 0) {
      return;
    }
    
    try {
      await updateCategoryBudget.mutateAsync({ categoryId, amount });
      setEditingId(null);
    } catch (err) {
      console.error('Failed to update category:', err);
    }
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditValue('');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const totalSpent = categories.reduce((sum, cat) => sum + cat.actualSpend, 0);
  const totalBudgeted = categories.reduce((sum, cat) => sum + cat.budgetedAmount, 0);
  const remaining = totalIncome - totalBudgeted;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Budget Categories</h3>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Category
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Actual Spend
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Budget
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Difference
              </th>
              <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {categories.map((category) => {
              const Icon = iconMap[category.icon] || Home;
              const difference = category.budgetedAmount - category.actualSpend;
              const isOverBudget = difference < 0;
              const isUnderBudget = difference > 0 && Math.abs(difference) > category.budgetedAmount * 0.05;
              const isEditing = editingId === category.id;

              return (
                <tr 
                  key={category.id}
                  className={`hover:bg-gray-50 transition-colors ${
                    isOverBudget ? 'bg-red-50' : isUnderBudget ? 'bg-green-50' : ''
                  }`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: `${category.color}20` }}
                      >
                        <Icon className="w-4 h-4" style={{ color: category.color }} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{category.name}</p>
                        <p className="text-xs text-gray-500">{category.transactionCount} transactions</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(category.actualSpend)}</p>
                    {category.trend !== 0 && (
                      <p className={`text-xs flex items-center justify-end gap-1 ${
                        category.trend > 0 ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {category.trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {Math.abs(category.trend)}%
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {isEditing ? (
                      <div className="flex items-center justify-end gap-2">
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
                          <input
                            type="number"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="pl-6 pr-3 py-1 border border-gray-300 rounded-md w-24 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSave(category.id);
                              if (e.key === 'Escape') handleCancel();
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="font-medium text-gray-900">{formatCurrency(category.budgetedAmount)}</p>
                        <p className="text-xs text-gray-500">{category.percentOfIncome}% of income</p>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className={`font-semibold ${
                      isOverBudget ? 'text-red-600' : isUnderBudget ? 'text-green-600' : 'text-gray-600'
                    }`}>
                      {difference > 0 ? '+' : ''}{formatCurrency(difference)}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-center gap-1">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => handleSave(category.id)}
                            disabled={updateCategoryBudget.isPending}
                            className="p-1.5 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:opacity-50 transition-colors"
                            aria-label="Save"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleCancel}
                            disabled={updateCategoryBudget.isPending}
                            className="p-1.5 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 disabled:opacity-50 transition-colors"
                            aria-label="Cancel"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleEdit(category)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                          aria-label="Edit budget"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-gray-50 border-t-2 border-gray-300">
            <tr>
              <td className="px-6 py-4 font-semibold text-gray-900">Total</td>
              <td className="px-6 py-4 text-right font-semibold text-gray-900">{formatCurrency(totalSpent)}</td>
              <td className="px-6 py-4 text-right font-semibold text-gray-900">{formatCurrency(totalBudgeted)}</td>
              <td className="px-6 py-4 text-right font-semibold text-gray-900" colSpan={2}>
                <div>
                  <p className="text-sm text-gray-600">Remaining</p>
                  <p className={`text-lg ${remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(remaining)}
                  </p>
                </div>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

