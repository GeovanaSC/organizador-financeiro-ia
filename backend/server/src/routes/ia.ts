import { Router } from "express";
import { categorizarTransacao } from "../services/categorizador";
import { gerarAlertasAtuais } from "../services/alertas";

export const iaRouter = Router();

iaRouter.post("/categorizar", async (req, res) => {
  const { descricao, valor, tipo } = req.body;
  if (!descricao || !["entrada", "saida"].includes(tipo)) {
    return res.status(400).json({ erro: "Informe descrição e tipo." });
  }
  const resultado = await categorizarTransacao(descricao, Number(valor || 0), tipo);
  res.json(resultado);
});

iaRouter.get("/alertas", (_req, res) => {
  res.json(gerarAlertasAtuais());
});