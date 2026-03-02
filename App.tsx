
import React, { useState, useEffect, useMemo } from 'react';
import { Transaction, SummaryData, Page, UserProfile } from './types';
import SummaryCards from './components/SummaryCards';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import Charts from './components/Charts';
import AuthSystem from './components/AuthSystem';
import { supabase } from './services/supabaseClient';

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Estados Admin
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [adminSelectedUserId, setAdminSelectedUserId] = useState<string | null>(null);
  const [adminSelectedUserEmail, setAdminSelectedUserEmail] = useState<string | null>(null);

  // Filtros de Dashboard
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [filterMonth, setFilterMonth] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) fetchProfile(u.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) fetchProfile(u.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (!error) setProfile(data);
    } catch (err) {
      console.error("Erro ao carregar perfil:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
      if (profile?.role === 'ADM') fetchAllUsers();
    }
  }, [user, profile, adminSelectedUserId]);

  const fetchAllUsers = async () => {
    const { data, error } = await supabase.from('profiles').select('*').order('full_name');
    if (!error) setAllUsers(data || []);
  };

  const fetchData = async () => {
    if (!user) return;
    try {
      const targetId = adminSelectedUserId || user.id;
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', targetId)
        .order('date', { ascending: false });

      if (error) throw error;
      setTransactions(data || []);
    } catch (err) {
      console.error("Erro ao buscar transações:", err);
    }
  };

  const handleAddTransaction = async (txData: Omit<Transaction, 'id' | 'user_id'>) => {
    if (!user) return;
    try {
      const { error } = await supabase
        .from('transactions')
        .insert([{ ...txData, user_id: user.id }]);
      
      if (error) throw error;
      fetchData();
      setCurrentPage('dashboard'); // Volta para o dashboard para ver o impacto
    } catch (err) {
      alert("Erro ao salvar transação.");
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    if (!window.confirm("Deseja realmente excluir esta transação?")) return;
    try {
      const { error } = await supabase.from('transactions').delete().eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (err) {
      alert("Erro ao excluir.");
    }
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const matchesCategory = filterCategory ? tx.category === filterCategory : true;
      const matchesMonth = filterMonth ? tx.date.startsWith(filterMonth) : true;
      return matchesCategory && matchesMonth;
    });
  }, [transactions, filterCategory, filterMonth]);

  const summary = useMemo<SummaryData>(() => {
    return filteredTransactions.reduce((acc, curr) => {
      const amt = Number(curr.amount);
      if (curr.type === 'INCOME') {
        acc.totalIncome += amt;
        acc.balance += amt;
      } else {
        acc.totalExpense += amt;
        acc.balance -= amt;
      }
      return acc;
    }, { totalIncome: 0, totalExpense: 0, balance: 0 });
  }, [filteredTransactions]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-zinc-900">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#FFD700]"></div>
    </div>
  );

  if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-zinc-900 p-8 text-center">
        <div className="w-16 h-16 bg-rose-500/20 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        </div>
        <h1 className="text-2xl font-black text-white mb-4 uppercase tracking-tight">Supabase não configurado</h1>
        <p className="text-zinc-400 max-w-md mb-8">
          Para que o Smart Invest funcione, você precisa configurar as variáveis de ambiente 
          <code className="bg-zinc-800 px-2 py-1 rounded mx-1 text-zinc-200">VITE_SUPABASE_URL</code> e 
          <code className="bg-zinc-800 px-2 py-1 rounded mx-1 text-zinc-200">VITE_SUPABASE_ANON_KEY</code> no painel de configurações.
        </p>
        <div className="bg-zinc-800/50 p-6 rounded-2xl border border-zinc-700 text-left w-full max-w-lg">
          <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4">Como obter as chaves:</p>
          <ol className="text-sm text-zinc-300 space-y-3 list-decimal list-inside">
            <li>Acesse seu projeto no <a href="https://supabase.com" target="_blank" className="text-[#FFD700] underline">Supabase</a></li>
            <li>Vá em <span className="font-bold">Project Settings</span> &gt; <span className="font-bold">API</span></li>
            <li>Copie a <span className="font-bold">Project URL</span> e a <span className="font-bold">anon public key</span></li>
            <li>Adicione-as no painel de configurações deste ambiente</li>
          </ol>
        </div>
      </div>
    );
  }

  if (!user) return <AuthSystem onLoginSuccess={setUser} />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full overflow-x-hidden relative">
      {/* Overlay Mobile */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Ticker de Tempo (Fixo Superior) */}
      <div className="w-full bg-black h-8 flex items-center justify-between px-4 z-[60] fixed top-0 left-0">
        <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-white p-1">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <p className="text-white text-[10px] font-black uppercase tracking-widest flex-1 text-center">
          {profile?.role === 'ADM' ? '🛡️ ADM MODE | ' : ''}
          {currentTime.toLocaleDateString('pt-BR')} | {currentTime.toLocaleTimeString('pt-BR')}
        </p>
      </div>

      <div className="flex flex-1 pt-8 w-full">
        {/* Sidebar */}
        <aside className={`fixed inset-y-0 left-0 w-64 bg-white border-r z-50 transition-transform lg:translate-x-0 mt-8 lg:mt-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="h-20 flex items-center px-8 border-b font-black text-xl tracking-tighter uppercase">
             <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center mr-3"><span className="text-[#FFD700]">$</span></div>
             Smart<span className="text-zinc-400">Invest</span>
          </div>
          <nav className="p-6 space-y-2">
            {[
              { id: 'dashboard', label: 'Painel', icon: '📊' },
              { id: 'transactions', label: 'Transações', icon: '💸' },
              ...(profile?.role === 'ADM' ? [{ id: 'admin', label: 'Usuários', icon: '👥' }] : [])
            ].map(item => (
              <button
                key={item.id}
                onClick={() => { setCurrentPage(item.id as Page); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all ${currentPage === item.id ? 'bg-zinc-800 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                <span className="text-lg">{item.icon}</span> {item.label}
              </button>
            ))}
          </nav>
          <div className="absolute bottom-16 w-full px-6">
            <button onClick={handleLogout} className="w-full py-4 bg-rose-50 text-rose-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-100">Sair</button>
          </div>
        </aside>

        {/* Área de Conteúdo */}
        <main className="flex-1 lg:ml-64 p-4 lg:p-10 pb-24 w-full max-w-full overflow-x-hidden">
          {adminSelectedUserId && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
              <span className="text-xs font-bold text-amber-800">Visualizando: {adminSelectedUserEmail}</span>
              <button onClick={() => setAdminSelectedUserId(null)} className="text-[10px] font-black uppercase text-amber-900 underline">Voltar ao meu</button>
            </div>
          )}

          {currentPage === 'dashboard' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header className="mb-8">
                <h1 className="text-2xl font-black text-slate-800 tracking-tight">Bem-vindo, {profile?.full_name?.split(' ')[0] || 'Investidor'}</h1>
                <p className="text-slate-400 text-sm">Aqui está o resumo da sua saúde financeira.</p>
              </header>
              <SummaryCards summary={summary} />
              <Charts 
                transactions={transactions} 
                onCategoryClick={setFilterCategory} 
                onMonthClick={setFilterMonth} 
                activeCategory={filterCategory} 
                activeMonth={filterMonth} 
              />
              {(filterCategory || filterMonth) && (
                <button 
                  onClick={() => { setFilterCategory(null); setFilterMonth(null); }}
                  className="mb-4 px-4 py-2 bg-zinc-800 text-white rounded-lg text-[10px] font-bold uppercase tracking-widest"
                >
                  Limpar Filtros ✕
                </button>
              )}
              <TransactionList transactions={filteredTransactions.slice(0, 5)} onDelete={handleDeleteTransaction} />
            </div>
          )}

          {currentPage === 'transactions' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <TransactionForm onAdd={handleAddTransaction} />
              <TransactionList transactions={transactions} onDelete={handleDeleteTransaction} />
            </div>
          )}

          {currentPage === 'admin' && profile?.role === 'ADM' && (
            <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in duration-500">
              <h2 className="text-xl font-black mb-6 uppercase tracking-tight">Gestão de Usuários</h2>
              <div className="space-y-3">
                {allUsers.map(u => (
                  <div key={u.id} className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">{u.full_name}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </div>
                    <button 
                      onClick={() => { setAdminSelectedUserId(u.id); setAdminSelectedUserEmail(u.email); setCurrentPage('dashboard'); }}
                      className="px-4 py-2 bg-zinc-200 hover:bg-zinc-300 rounded-xl text-[10px] font-bold uppercase"
                    >
                      Ver Dados
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
