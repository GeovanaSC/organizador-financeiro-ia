import type { Meta, Transacao } from "../types/financas";

interface Props {
  transacoes: Transacao[];
  metas: Meta[];
}

function formatBRL(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function ResumoCards({ transacoes, metas }: Props) {
  const entradas = transacoes
    .filter((t) => t.tipo === "entrada")
    .reduce((acc, t) => acc + Math.abs(t.valor), 0);

  const saidas = transacoes
    .filter((t) => t.tipo === "saida")
    .reduce((acc, t) => acc + Math.abs(t.valor), 0);

  const saldo = entradas - saidas;

  const metasProgresso = metas.filter((m) => m.tipo !== "teto_categoria");
  const alvoTotal = metasProgresso.reduce((acc, m) => acc + m.valor_alvo, 0);
  const atualTotal = metasProgresso.reduce((acc, m) => acc + m.valor_atual, 0);
  const pctMetas = alvoTotal > 0 ? Math.min(100, (atualTotal / alvoTotal) * 100) : 0;

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="card-figma p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Entradas
        </p>
        <p className="mt-2 text-2xl font-bold text-emerald-400">{formatBRL(entradas)}</p>
      </div>

      <div className="card-figma p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Saídas
        </p>
        <p className="mt-2 text-2xl font-bold text-rose-400">{formatBRL(saidas)}</p>
      </div>

      <div className="card-figma p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Saldo líquido
        </p>
        <p
          className={`mt-2 text-2xl font-bold ${
            saldo >= 0 ? "text-purple-100" : "text-rose-400"
          }`}
        >
          {formatBRL(saldo)}
        </p>
      </div>

      <div className="card-figma p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          Metas e dívidas
        </p>
        <p className="mt-2 text-2xl font-bold text-violet-300">{pctMetas.toFixed(0)}%</p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-purple-950">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-fuchsia-400"
            style={{ width: `${pctMetas}%` }}
          />
        </div>
        <p className="mt-1.5 text-xs text-purple-200/75">
          {formatBRL(atualTotal)} de {formatBRL(alvoTotal)}
        </p>
      </div>
    </section>
  );
}