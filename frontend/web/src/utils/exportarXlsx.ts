import * as XLSX from "xlsx";
import type { Meta, Transacao } from "../types/financas";

export function baixarPlanilhaXlsx(transacoes: Transacao[], metas: Meta[]) {
  const wb = XLSX.utils.book_new();

  const entradas = transacoes
    .filter((t) => t.tipo === "entrada")
    .reduce((acc, t) => acc + Math.abs(t.valor), 0);

  const saidas = transacoes
    .filter((t) => t.tipo === "saida")
    .reduce((acc, t) => acc + Math.abs(t.valor), 0);

  const abaResumo = XLSX.utils.json_to_sheet([
    { Indicador: "Entradas (R$)", Valor: Number(entradas.toFixed(2)) },
    { Indicador: "Saidas (R$)", Valor: Number(saidas.toFixed(2)) },
    { Indicador: "Saldo liquido (R$)", Valor: Number((entradas - saidas).toFixed(2)) },
  ]);
  XLSX.utils.book_append_sheet(wb, abaResumo, "Resumo");

  const abaTransacoes = XLSX.utils.json_to_sheet(
    transacoes.map((t) => ({
      Tipo: t.tipo,
      Data: t.data_iso,
      Descricao: t.descricao,
      Categoria: t.categoria,
      Origem_IA: t.origem_ia === 1 ? "Sim" : "Nao",
      Valor: t.tipo === "saida" ? -Math.abs(t.valor) : Math.abs(t.valor),
    }))
  );
  XLSX.utils.book_append_sheet(wb, abaTransacoes, "Transacoes");

  const abaMetas = XLSX.utils.json_to_sheet(
    metas.map((m) => ({
      Titulo: m.titulo,
      Tipo: m.tipo,
      Valor_Atual: m.valor_atual,
      Valor_Alvo: m.valor_alvo,
    }))
  );
  XLSX.utils.book_append_sheet(wb, abaMetas, "Metas");

  const hoje = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `organizador-financeiro-${hoje}.xlsx`);
}