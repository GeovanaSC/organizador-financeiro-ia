import { useEffect, useState } from "react";
import { api } from "../services/api";
import type { NovaTransacaoInput, TipoTransacao, Transacao } from "../types/financas";

interface Props {
  aberto: boolean;
  onFechar: () => void;
  onSalvar: (input: NovaTransacaoInput, id?: number) => Promise<void>;
  transacaoInicial?: Transacao | null;
}

const CATEGORIAS = [
  "",
  "Alimentação",
  "Transporte",
  "Moradia",
  "Saúde",
  "Lazer",
  "Educação",
  "Dívidas",
  "Salário/Renda",
  "Outros",
];

export function ModalTransacao({
  aberto,
  onFechar,
  onSalvar,
  transacaoInicial,
}: Props) {
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState<TipoTransacao>("saida");
  const [categoria, setCategoria] = useState("");
  const [dataIso, setDataIso] = useState(() => new Date().toISOString().slice(0, 10));
  const [iaInfo, setIaInfo] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!aberto) return;

    if (transacaoInicial) {
      setDescricao(transacaoInicial.descricao);
      setValor(String(Math.abs(transacaoInicial.valor)));
      setTipo(transacaoInicial.tipo);
      setCategoria(transacaoInicial.categoria || "");
      setDataIso(transacaoInicial.data_iso);
      setIaInfo(null);
    } else {
      setDescricao("");
      setValor("");
      setTipo("saida");
      setCategoria("");
      setDataIso(new Date().toISOString().slice(0, 10));
      setIaInfo(null);
    }
  }, [aberto, transacaoInicial]);

  if (!aberto) return null;

  async function handleSugerirIA() {
    if (!descricao.trim()) return;
    setIaInfo("Consultando IA...");
    try {
      const res = await api.sugerirCategoria({
        descricao,
        valor: Number(valor || 0),
        tipo,
      });
      setCategoria(res.categoria);
      setIaInfo(res.origem_ia ? "Sugerido pelo Gemini" : "Sugerido por regras locais");
    } catch {
      setIaInfo("Não foi possível sugerir agora.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(valor);
    if (!descricao.trim() || !Number.isFinite(num) || num <= 0) return;
    setSalvando(true);
    try {
      await onSalvar(
        {
          descricao: descricao.trim(),
          valor: num,
          tipo,
          categoria: categoria || undefined,
          data_iso: dataIso,
        },
        transacaoInicial?.id
      );
      setDescricao("");
      setValor("");
      setCategoria("");
      setIaInfo(null);
      onFechar();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <form
        onSubmit={handleSubmit}
        className="card-figma w-full max-w-md space-y-4 bg-[#160d2b] p-6"
      >
        <h2 className="text-lg font-semibold text-purple-100">
          {transacaoInicial ? "Editar transação" : "Nova transação"}
        </h2>

        <div className="grid grid-cols-2 gap-2">
          {(["saida", "entrada"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTipo(t)}
              className={`rounded-xl py-2 text-sm font-medium transition ${
                tipo === t
                  ? "bg-purple-600 text-white"
                  : "bg-purple-950/60 text-purple-200 hover:bg-purple-900/60"
              }`}
            >
              {t === "saida" ? "Saída" : "Entrada"}
            </button>
          ))}
        </div>

        <input
          type="text"
          required
          placeholder="Ex.: Mercado Assaí, Uber, Salário"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          className="w-full rounded-xl border border-purple-500/30 bg-[#0c0718] px-3.5 py-2.5 text-sm"
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder="Valor (R$)"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            className="w-full rounded-xl border border-purple-500/30 bg-[#0c0718] px-3.5 py-2.5 text-sm"
          />
          <input
            type="date"
            required
            value={dataIso}
            onChange={(e) => setDataIso(e.target.value)}
            className="w-full rounded-xl border border-purple-500/30 bg-[#0c0718] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex gap-2">
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="flex-1 rounded-xl border border-purple-500/30 bg-[#0c0718] px-3 py-2.5 text-sm"
            >
              {CATEGORIAS.map((c) => (
                <option key={c || "auto"} value={c}>
                  {c || "Automática (IA ao salvar)"}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleSugerirIA}
              className="rounded-xl border border-purple-400/40 bg-purple-950/70 px-3 text-xs font-medium text-purple-100 hover:bg-purple-900/70"
            >
              Sugerir IA
            </button>
          </div>
          {iaInfo && <p className="text-xs text-purple-300">{iaInfo}</p>}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onFechar}
            className="rounded-xl px-4 py-2 text-sm text-purple-300/70 hover:text-purple-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvando}
            className="rounded-xl bg-purple-600 px-5 py-2 text-sm font-medium text-white hover:bg-purple-500 disabled:opacity-50"
          >
            {salvando ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </div>
  );
}