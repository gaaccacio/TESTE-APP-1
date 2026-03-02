
import React from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, 
  Rectangle
} from 'recharts';
import { Transaction } from '../types';
import { CHART_COLORS } from '../constants';

interface ChartsProps {
  transactions: Transaction[];
  onCategoryClick?: (category: string) => void;
  onMonthClick?: (month: string) => void;
  activeCategory?: string | null;
  activeMonth?: string | null;
}

const Charts: React.FC<ChartsProps> = ({ 
  transactions, 
  onCategoryClick, 
  onMonthClick, 
  activeCategory, 
  activeMonth 
}) => {
  const expenseData = transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((acc: any[], curr) => {
      const existing = acc.find(item => item.name === curr.category);
      if (existing) {
        existing.value += curr.amount;
      } else {
        acc.push({ name: curr.category, value: curr.amount });
      }
      return acc;
    }, []);

  const monthlyData = transactions.reduce((acc: any[], curr) => {
    const month = curr.date.substring(0, 7); // YYYY-MM
    const existing = acc.find(item => item.month === month);
    if (existing) {
      if (curr.type === 'INCOME') existing.income += curr.amount;
      else existing.expense += curr.amount;
    } else {
      acc.push({
        month,
        income: curr.type === 'INCOME' ? curr.amount : 0,
        expense: curr.type === 'EXPENSE' ? curr.amount : 0
      });
    }
    return acc;
  }, []).sort((a, b) => a.month.localeCompare(b.month));

  const handlePieClick = (data: any) => {
    if (onCategoryClick) onCategoryClick(data.name);
  };

  const handleBarClick = (data: any) => {
    if (onMonthClick && data.month) onMonthClick(data.month);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Gráfico de Pizza - Gastos por Categoria */}
      <div className={`bg-white p-6 rounded-3xl shadow-sm border border-slate-100 transition-all ${activeCategory ? 'ring-2 ring-zinc-800' : ''}`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Gastos por Categoria</h3>
          {activeCategory && (
            <span className="text-[10px] font-black bg-zinc-800 text-white px-2 py-0.5 rounded-lg uppercase animate-pulse">Filtrado</span>
          )}
        </div>
        <div className="h-[300px]">
          {expenseData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  onClick={handlePieClick}
                  style={{ cursor: 'pointer' }}
                >
                  {expenseData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={CHART_COLORS[index % CHART_COLORS.length]} 
                      opacity={activeCategory ? (activeCategory === entry.name ? 1 : 0.3) : 1}
                      stroke={activeCategory === entry.name ? '#000' : 'none'}
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400 text-xs font-bold uppercase tracking-widest">Sem dados de gastos</div>
          )}
        </div>
      </div>

      {/* Gráfico de Barra - Fluxo Mensal */}
      <div className={`bg-white p-6 rounded-3xl shadow-sm border border-slate-100 transition-all ${activeMonth ? 'ring-2 ring-zinc-800' : ''}`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Fluxo Mensal</h3>
          {activeMonth && (
            <span className="text-[10px] font-black bg-zinc-800 text-white px-2 py-0.5 rounded-lg uppercase animate-pulse">Filtrado</span>
          )}
        </div>
        <div className="h-[300px]">
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              {/* Fix: casting event e to any to access activePayload as it's not correctly typed in the library's mouse handler data for this event */}
              <BarChart data={monthlyData} onClick={(e: any) => e && e.activePayload && e.activePayload.length > 0 && handleBarClick(e.activePayload[0].payload)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fontWeight: 700 }}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fontWeight: 700 }}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Legend iconType="circle" />
                <Bar 
                  dataKey="income" 
                  name="Entrada" 
                  fill="#10b981" 
                  radius={[4, 4, 0, 0]} 
                  opacity={activeMonth ? 1 : 1}
                />
                <Bar 
                  dataKey="expense" 
                  name="Saída" 
                  fill="#ef4444" 
                  radius={[4, 4, 0, 0]} 
                  opacity={activeMonth ? 1 : 1}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400 text-xs font-bold uppercase tracking-widest">Sem dados históricos</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Charts;
