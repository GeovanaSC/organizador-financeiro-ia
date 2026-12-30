import { Router } from "express";
import { db } from "../db/sqlite";
import { categorizarTransacao } from "../services/categorizador";

export const transacoesRouter = Router();

transacoesRouter.get("/", (_req, res) => {
  const rows = db.prepare("SELECT * FROM transacoes ORDER BY data_iso DESC, id DESC").all();
  res.json(rows);
});

transacoesRouter.post("/", async (req, res) => {
  const { descricao, valor, tipo, data_iso, categoria } = req.body;
  const valorNum = Number(valor);

  if (
    !descricao ||
    !data_iso ||
    !["entrada", "saida"].includes(tipo) ||
    !Number.isFinite(valorNum) ||
    valorNum === 0
  ) {
    return res.status(400).json({ erro: "Preencha descrição, valor diferente de zero, tipo e data." });
  }

  const valorFinal = tipo === "saida" ? -Math.abs(valorNum) : Math.abs(valorNum);
  let categoriaFinal = categoria?.trim();
  let origemIa = 0;

  if (!categoriaFinal) {
    const resultado = await categorizarTransacao(descricao, valorFinal, tipo);
    categoriaFinal = resultado.categoria;
    origemIa = resultado.origem_ia ? 1 : 0;
  }

  const info = db
    .prepare(
      `INSERT INTO transacoes (descricao, valor, tipo, categoria, origem_ia, data_iso)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(descricao.trim(), valorFinal, tipo, categoriaFinal, origemIa, data_iso);

  const criada = db.prepare("SELECT * FROM transacoes WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json(criada);
});

transacoesRouter.delete("/:id", (req, res) => {
  db.prepare("DELETE FROM transacoes WHERE id = ?").run(req.params.id);
  res.status(204).send();
});