import path from "path";
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import express from "express";
import cors from "cors";
import { transacoesRouter } from "./routes/transacoes";
import { metasRouter } from "./routes/metas";
import { iaRouter } from "./routes/ia";

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/transacoes", transacoesRouter);
app.use("/metas", metasRouter);
app.use("/ia", iaRouter);

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});