import { Router } from "express";
import { db } from "../db/sqlite";

export const metasRouter = Router();

metasRouter.get("/", (_req, res) => {
  const rows = db.prepare("SELECT * FROM metas ORDER BY id DESC").all();
  res.json(rows);
});

metasRouter.post("/", (req, res) => {
  const { titulo, tipo, categoria, valor_alvo, valor_atual, prazo_iso } = req.body;
  const alvo = Number(valor_alvo);
  const atual = Number(valor_atual || 0);

  if (!titulo || !["reserva", "divida", "teto_categoria"].includes(tipo) || !Number.isFinite(alvo) || alvo <= 0) {
    return res.status(400).json({ erro: "Dados da meta inválidos." });
  }

  const info = db
    .prepare(
      `INSERT INTO metas (titulo, tipo, categoria, valor_alvo, valor_atual, prazo_iso)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(titulo.trim(), tipo, categoria || null, alvo, atual, prazo_iso || null);

  const criada = db.prepare("SELECT * FROM metas WHERE id = ?").get(info.lastInsertRowid);
  res.status(201).json(criada);
});

metasRouter.patch("/:id", (req, res) => {
  const { valor_atual } = req.body;
  db.prepare("UPDATE metas SET valor_atual = ? WHERE id = ?").run(Number(valor_atual || 0), req.params.id);
  const atualizada = db.prepare("SELECT * FROM metas WHERE id = ?").get(req.params.id);
  res.json(atualizada);
});