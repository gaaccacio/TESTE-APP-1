
import React, { useState } from 'react';
import { CATEGORIES, Transaction, TransactionType } from '../types';

interface TransactionFormProps {
  onAdd: (transaction: Omit<Transaction, 'id' | 'user_id'>) => void;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ onAdd }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [type, setType] = useState<TransactionType>('EXPENSE');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const numericAmount = parseFloat(amount.replace(',', '.'));
    if (!description.trim()) {
      alert("Por favor, insira uma descrição.");
      return;
    }
    if (isNaN(numericAmount) || numericAmount <= 0) {
      alert("O valor deve ser um número positivo.");
      return;
    }

    onAdd({
      description: description.trim(),
      amount: numericAmount,
      category,
      type,
      date,
    });

    setDescription('');
    setAmount('');
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800 tracking-tight">Nova Transação</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Descrição</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-800 transition-all"
              placeholder="Ex: Aluguel, Supermercado..."
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Valor (R$)</label>
            <input
              type="text"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-800 transition-all font-bold text-lg"
              placeholder="0,00"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-800 transition-all font-medium"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Tipo</label>
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200 h-[50px]">
              <button
                type="button"
                onClick={() => setType('INCOME')}
                className={`flex-1 rounded-lg text-sm font-bold transition-all ${type === 'INCOME' ? 'bg-emerald-500 text-white shadow-lg translate-y-[-2px]' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Entrada
              </button>
              <button
                type="button"
                onClick={() => setType('EXPENSE')}
                className={`flex-1 rounded-lg text-sm font-bold transition-all ${type === 'EXPENSE' ? 'bg-rose-500 text-white shadow-lg translate-y-[-2px]' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Saída
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 pt-4 border-t border-slate-100">
          <div className="w-full md:w-64">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 ml-1">Data da Transação</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-800 transition-all"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full md:w-auto px-10 py-4 bg-zinc-800 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-zinc-900 shadow-xl transform active:scale-95 transition-all"
          >
            Salvar Transação
          </button>
        </div>
      </form>
    </div>
  );
};

export default TransactionForm;
