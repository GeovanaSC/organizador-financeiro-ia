import type { AlertaItem, Meta, NovaTransacaoInput, Transacao } from "../types/financas";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.erro || `Erro HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const api = {
  listarTransacoes: () => request<Transacao[]>("/transacoes"),
  criarTransacao: (payload: NovaTransacaoInput) =>
    request<Transacao>("/transacoes", { method: "POST", body: JSON.stringify(payload) }),
  atualizarTransacao: (id: number, payload: NovaTransacaoInput) =>
    request<Transacao>(`/transacoes/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  excluirTransacao: (id: number) => request<void>(`/transacoes/${id}`, { method: "DELETE" }), listarMetas: () => request<Meta[]>("/metas"), criarMeta: (payload: Omit<Meta, "id">) => request<Meta>("/metas", { method: "POST", body: JSON.stringify(payload) }), atualizarMeta: (id: number, valor_atual: number) => request<Meta>(`/metas/${id}`, { method: "PATCH", body: JSON.stringify({ valor_atual }) }),
  listarAlertas: () => request<AlertaItem[]>("/ia/alertas"),
  sugerirCategoria: (payload: { descricao: string; valor: number; tipo: "entrada" | "saida" }) =>
    request<{ categoria: string; origem_ia: boolean }>("/ia/categorizar", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};