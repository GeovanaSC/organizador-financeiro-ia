import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Transacao } from "../types/financas";

interface Props {
  transacoes: Transacao[];
}

export function GraficoCategorias({ transacoes }: Props) {
  const mapa = new Map<string, number>();

  for (const t of transacoes) {
    if (t.tipo !== "saida") continue;
    mapa.set(t.categoria, (mapa.get(t.categoria) || 0) + Math.abs(t.valor));
  }

  const dados = Array.from(mapa.entries())
    .map(([categoria, total]) => ({ categoria, total: Number(total.toFixed(2)) }))
    .sort((a, b) => b.total - a.total);

  return (
    <div className="card-figma p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-purple-100">Gastos por categoria</h2>
        <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-xs text-purple-200">
          {dados.length} categorias
        </span>
      </div>
      {dados.length === 0 ? (
        <p className="py-12 text-center text-sm text-purple-200/60">
          Nenhuma saída registrada ainda.
        </p>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dados}>
              <CartesianGrid strokeDasharray="3 3" stroke="#3b2667" />
              <XAxis dataKey="categoria" stroke="#ddd6fe" fontSize={12} />
              <YAxis stroke="#ddd6fe" fontSize={12} />
              <Tooltip
                cursor={{ fill: "rgba(168, 85, 247, 0.14)" }}
                contentStyle={{
                  backgroundColor: "#160d2b",
                  borderColor: "#a855f7",
                  borderRadius: "12px",
                  color: "#f5f3ff",
                }}
                labelStyle={{ color: "#f5f3ff", fontWeight: 600 }}
                itemStyle={{ color: "#e9d5ff" }}
                formatter={(value: number) =>
                  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
                }
              />
              <Bar
                dataKey="total"
                fill="#a855f7"
                activeBar={{ fill: "#c084fc" }}
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}