import { db } from "../db/sqlite";

export interface AlertaItem {
  mensagem: string;
  severidade: "info" | "atencao" | "critico";
  categoria?: string;
}

export function gerarAlertasAtuais(): AlertaItem[] {
  const mesAtual = new Date().toISOString().slice(0, 7);

  const gastos = db
    .prepare(
      `SELECT categoria, SUM(ABS(valor)) as total
       FROM transacoes
       WHERE tipo = 'saida' AND data_iso LIKE ?
       GROUP BY categoria`
    )
    .all(`${mesAtual}%`) as { categoria: string; total: number }[];

  const tetos = db
    .prepare(
      `SELECT categoria, valor_alvo FROM metas WHERE tipo = 'teto_categoria' AND categoria IS NOT NULL`
    )
    .all() as { categoria: string; valor_alvo: number }[];

  const alertas: AlertaItem[] = [];

  for (const teto of tetos) {
    const gasto = gastos.find((g) => g.categoria === teto.categoria)?.total || 0;
    const percentual = teto.valor_alvo > 0 ? (gasto / teto.valor_alvo) * 100 : 0;

    if (percentual >= 100) {
      alertas.push({
        categoria: teto.categoria,
        severidade: "critico",
        mensagem: `Você ultrapassou o teto de ${teto.categoria} (${percentual.toFixed(0)}% usado: R$ ${gasto.toFixed(2)} de R$ ${teto.valor_alvo.toFixed(2)}).`,
      });
    } else if (percentual >= 80) {
      alertas.push({
        categoria: teto.categoria,
        severidade: "atencao",
        mensagem: `Atenção: ${teto.categoria} já atingiu ${percentual.toFixed(0)}% do teto mensal (R$ ${gasto.toFixed(2)} de R$ ${teto.valor_alvo.toFixed(2)}).`,
      });
    }
  }

  if (alertas.length === 0) {
    alertas.push({
      severidade: "info",
      mensagem: "Tudo sob controle! Nenhum teto de categoria foi ultrapassado este mês.",
    });
  }

  return alertas;
}