import type { AlertaItem } from "../types/financas";

interface Props {
  alertas: AlertaItem[];
}

const ESTILOS = {
  info: "border-purple-400/35 bg-purple-950/50 text-purple-100",
  atencao: "border-amber-400/45 bg-amber-950/45 text-amber-100",
  critico: "border-rose-500/55 bg-rose-950/50 text-rose-100",
};

export function ListaAlertas({ alertas }: Props) {
  return (
    <div className="card-figma p-5">
      <h2 className="mb-3 text-base font-semibold text-purple-100">Alertas inteligentes</h2>
      <ul className="space-y-2.5">
        {alertas.map((a, idx) => (
          <li
            key={idx}
            className={`rounded-xl border px-3.5 py-2.5 text-sm ${ESTILOS[a.severidade]}`}
          >
            {a.mensagem}
          </li>
        ))}
      </ul>
    </div>
  );
}