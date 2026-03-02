
import { Transaction } from "../types";

export const exportToCSV = (transactions: Transaction[]) => {
  if (transactions.length === 0) return;

  const headers = ['Data', 'Descricao', 'Categoria', 'Tipo', 'Valor'];
  const rows = transactions.map(t => [
    t.date,
    t.description,
    t.category,
    t.type,
    t.amount.toString().replace('.', ',')
  ]);

  const csvContent = [
    headers.join(';'),
    ...rows.map(e => e.join(';'))
  ].join('\n');

  const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `extrato_smart_invest_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const syncToWebhook = async (url: string, data: any): Promise<boolean> => {
  try {
    const response = await fetch(url, {
      method: 'POST',
      mode: 'no-cors', // Necessário para alguns webhooks de Apps Script simples
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return true; // No modo 'no-cors', não conseguimos ler o status, mas o envio é disparado
  } catch (error) {
    console.error("Erro na sincronização:", error);
    return false;
  }
};
