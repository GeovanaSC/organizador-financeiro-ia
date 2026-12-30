import { useEffect, useState } from "react";
import { GraficoCategorias } from "./components/GraficoCategorias";
import { ListaAlertas } from "./components/ListaAlertas";
import { ModalTransacao } from "./components/ModalTransacao";
import { ResumoCards } from "./components/ResumoCards";
import { api } from "./services/api";
import { baixarPlanilhaXlsx } from "./utils/exportarXlsx";
import type { AlertaItem, Meta, NovaTransacaoInput, Transacao } from "./types/financas";

type SecaoAtiva = "visao" | "resumo" | "graficos" | "alertas" | "lancamentos";

const ABAS: { id: SecaoAtiva; label: string }[] = [
  { id: "visao", label: "1. Início" },
  { id: "resumo", label: "2. Resumo" },
  { id: "graficos", label: "3. Categorias" },
  { id: "alertas", label: "4. Alertas & Metas" },
  { id: "lancamentos", label: "5. Lançamentos" },
];

export function App() {
  const [secao, setSecao] = useState<SecaoAtiva>("visao");
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [metas, setMetas] = useState<Meta[]>([]);
  const [alertas, setAlertas] = useState<AlertaItem[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [transacaoEditando, setTransacaoEditando] = useState<Transacao | null>(null);

  async function carregarTudo() {
    try {
      setErro(null);
      const [t, m, a] = await Promise.all([
        api.listarTransacoes(),
        api.listarMetas(),
        api.listarAlertas(),
      ]);
      setTransacoes(t);
      setMetas(m);
      setAlertas(a);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar dados.");
    }
  }

  useEffect(() => {
    carregarTudo();
  }, []);

  async function handleSalvarTransacao(input: NovaTransacaoInput, id?: number) {
  if (id !== undefined) {
    await api.atualizarTransacao(id, input);
  } else {
    await api.criarTransacao(input);
  }
  setTransacaoEditando(null);
  await carregarTudo();
}

  async function handleExcluir(id: number) {
    await api.excluirTransacao(id);
    await carregarTudo();
  }

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="card-figma flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <h1 className="mt-1.5 text-2xl font-bold text-purple-100">
              Organizador Financeiro Inteligente
            </h1>
            <p className="text-sm text-purple-300/75">
              Categorização com IA, metas/dívidas e alertas de teto.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => baixarPlanilhaXlsx(transacoes, metas)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-4 py-2.5 text-sm font-medium text-purple-100 transition hover:bg-purple-900/60"
            >
              Exportar Excel (.xlsx)
            </button>
            <button
              onClick={() => setModalAberto(true)}
              className="rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-purple-500"
            >
              + Nova transação
            </button>
          </div>
        </header>

        <nav className="flex flex-wrap gap-2">
          {ABAS.map((aba) => (
            <button
              key={aba.id}
              type="button"
              onClick={() => setSecao(aba.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                secao === aba.id
                  ? "bg-purple-600 text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--surface-card)] text-purple-200 hover:bg-purple-900/50"
              }`}
            >
              {aba.label}
            </button>
          ))}
        </nav>

        {erro && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 p-3 text-sm text-rose-200">
            {erro}
          </div>
        )}

        {(secao === "visao" || secao === "resumo") && (
          <ResumoCards transacoes={transacoes} metas={metas} />
        )}

        {(secao === "visao" || secao === "graficos" || secao === "alertas") && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {(secao === "visao" || secao === "graficos") && (
              <div className={secao === "graficos" ? "lg:col-span-3" : "lg:col-span-2"}>
                <GraficoCategorias transacoes={transacoes} />
              </div>
            )}
            {(secao === "visao" || secao === "alertas") && (
              <div className={secao === "alertas" ? "lg:col-span-3" : ""}>
                <ListaAlertas alertas={alertas} />
              </div>
            )}
          </div>
        )}

        {secao === "alertas" && (
          <section className="card-figma p-5">
            <h2 className="mb-3 text-base font-semibold text-purple-100">Metas e tetos ativos</h2>
            {metas.length === 0 ? (
              <p className="text-sm text-purple-200/65">Nenhuma meta cadastrada ainda.</p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {metas.map((m) => {
                  const pct = m.valor_alvo > 0 ? Math.min(100, (m.valor_atual / m.valor_alvo) * 100) : 0;
                  return (
                    <div
                      key={m.id}
                      className="rounded-xl border border-purple-500/20 bg-[#130a26] p-4"
                    >
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-purple-100">{m.titulo}</span>
                        <span className="text-xs text-purple-300">{pct.toFixed(0)}%</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-purple-950">
                        <div
                          className="h-full rounded-full bg-purple-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {(secao === "visao" || secao === "lancamentos") && (
          <section className="card-figma p-5">
            <h2 className="mb-4 text-base font-semibold text-purple-100">Transações recentes</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-purple-500/20 text-purple-300/75">
                  <tr>
                    <th className="py-2">Data</th>
                    <th className="py-2">Descrição</th>
                    <th className="py-2">Categoria</th>
                    <th className="py-2 text-right">Valor</th>
                    <th className="py-2 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-500/15">
                  {transacoes.map((t) => (
                    <tr key={t.id}>
                      <td className="py-2.5 text-purple-200/70">{t.data_iso}</td>
                      <td className="py-2.5">
                        {t.descricao}{" "}
                        {t.origem_ia === 1 && (
                          <span className="ml-1 rounded bg-purple-500/25 px-1.5 py-0.5 text-[10px] text-purple-100">
                            IA
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 text-purple-200">{t.categoria}</td>
                      <td
                        className={`py-2.5 text-right font-medium ${
                          t.tipo === "entrada" ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {t.tipo === "saida" ? "-" : ""}
                        {Math.abs(t.valor).toLocaleString("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        })}
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setTransacaoEditando(t);
                              setModalAberto(true);
                            }}
                            className="text-xs text-purple-200 hover:text-purple-400"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleExcluir(t.id)}
                            className="text-xs text-purple-300/70 hover:text-rose-400"
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      <ModalTransacao
        aberto={modalAberto}
        transacaoInicial={transacaoEditando}
        onFechar={() => {
          setModalAberto(false);
          setTransacaoEditando(null);
        }}
        onSalvar={handleSalvarTransacao}
      />
    </div>
  );
}

export default App;