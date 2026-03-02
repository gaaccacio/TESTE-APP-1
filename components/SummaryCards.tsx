
import React from 'react';
import { SummaryData } from '../types';

interface SummaryCardsProps {
  summary: SummaryData;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({ summary }) => {
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
        <p className="text-slate-500 text-sm font-medium mb-1">Entradas</p>
        <p className="text-emerald-600 text-2xl font-bold">{formatCurrency(summary.totalIncome)}</p>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 transition-all hover:shadow-md">
        <p className="text-slate-500 text-sm font-medium mb-1">Saídas</p>
        <p className="text-rose-500 text-2xl font-bold">{formatCurrency(summary.totalExpense)}</p>
      </div>
      <div className="bg-zinc-800 p-6 rounded-2xl shadow-lg transition-all hover:shadow-xl">
        <p className="text-zinc-200 text-sm font-medium mb-1">Saldo Atual</p>
        <p className="text-white text-2xl font-bold">{formatCurrency(summary.balance)}</p>
      </div>
    </div>
  );
};

export default SummaryCards;
