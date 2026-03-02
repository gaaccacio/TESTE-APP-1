
import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';

interface AuthSystemProps {
  onLoginSuccess: (user: any) => void;
}

type AuthMode = 'login' | 'signup' | 'recover';

const AuthSystem: React.FC<AuthSystemProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [lastEmailSent, setLastEmailSent] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: formData.email,
      password: formData.password,
    });

    if (authError) {
      if (authError.message.includes('Email not confirmed')) {
        setError('E-mail ainda não confirmado. Verifique sua caixa de entrada ou spam.');
        setLastEmailSent(formData.email);
      } else {
        setError(authError.message);
      }
      setLoading(false);
    } else {
      onLoginSuccess(data.user);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);
    const { data, error: authError } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: { full_name: formData.name }
      }
    });

    setLoading(false);
    if (authError) {
      setError(authError.message);
    } else {
      setMessage('Cadastro realizado! Enviamos um link de confirmação.');
      setLastEmailSent(formData.email);
      setMode('login');
    }
  };

  const handleResend = async () => {
    if (!lastEmailSent) return;
    setLoading(true);
    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email: lastEmailSent,
    });
    setLoading(false);
    if (resendError) {
      setError(resendError.message);
    } else {
      setMessage('E-mail de confirmação reenviado! Verifique também a pasta de SPAM.');
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(formData.email);
    setLoading(false);
    if (resetError) {
      setError(resetError.message);
    } else {
      setMessage('E-mail de recuperação enviado!');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl overflow-hidden">
        <div className="p-10">
          <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center shadow-xl mx-auto mb-6">
            <span className="text-[#FFD700] text-4xl font-black">$</span>
          </div>
          
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase text-center mb-1">
            Smart <span className="text-zinc-400">Invest</span>
          </h1>
          <p className="text-slate-400 text-center text-sm font-medium mb-8">
            {mode === 'login' ? 'Acesse sua conta' : mode === 'signup' ? 'Crie sua conta' : 'Recuperação de acesso'}
          </p>

          {error && (
            <div className="mb-4 p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs font-bold">
              <p className="uppercase mb-2">{error}</p>
              {error.includes('confirmed') && (
                <button 
                  onClick={handleResend}
                  className="text-rose-800 underline decoration-2 underline-offset-2"
                >
                  Reenviar link de confirmação agora
                </button>
              )}
            </div>
          )}
          
          {message && (
            <div className="mb-4 p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl text-xs font-bold">
              <p className="mb-2">{message}</p>
              <div className="flex flex-col gap-1 opacity-80 font-medium normal-case">
                <p>• Verifique sua pasta de **Spam** ou Lixo Eletrônico.</p>
                <p>• O e-mail pode levar até 5 minutos para chegar.</p>
              </div>
              {lastEmailSent && (
                <button 
                  onClick={handleResend}
                  className="mt-3 text-emerald-900 underline decoration-2 underline-offset-2 uppercase text-[10px] block"
                >
                  Não recebeu? Clique para reenviar
                </button>
              )}
            </div>
          )}

          <form onSubmit={mode === 'login' ? handleLogin : mode === 'signup' ? handleSignUp : handleRecover} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Nome Completo</label>
                <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-800" required />
              </div>
            )}

            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">E-mail</label>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-800" required />
            </div>

            {mode !== 'recover' && (
              <>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Senha</label>
                  <input type="password" name="password" value={formData.password} onChange={handleInputChange} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-800" required />
                </div>
                {mode === 'signup' && (
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Confirmar Senha</label>
                    <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleInputChange} className="w-full px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-zinc-800" required />
                  </div>
                )}
              </>
            )}

            <button type="submit" disabled={loading} className="w-full py-4 bg-zinc-800 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl hover:bg-zinc-900 transition-all disabled:opacity-50">
              {loading ? 'Aguarde...' : mode === 'login' ? 'Entrar' : mode === 'signup' ? 'Cadastrar' : 'Recuperar'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm">
            {mode === 'login' ? (
              <p className="text-slate-500">Novo por aqui? <button onClick={() => setMode('signup')} className="text-zinc-900 font-bold">Criar Conta</button></p>
            ) : (
              <p className="text-slate-500">Já tem conta? <button onClick={() => setMode('login')} className="text-zinc-900 font-bold">Voltar ao Login</button></p>
            )}
            {mode === 'login' && <button onClick={() => setMode('recover')} className="block mx-auto mt-2 text-[10px] text-slate-400 uppercase font-bold tracking-widest">Esqueci minha senha</button>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthSystem;
