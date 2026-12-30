# Organizador Financeiro Inteligente

Aplicação full-stack de organização financeira pessoal com categorização assistida por IA, acompanhamento de metas/tetos, edição de transações e exportação de planilha em Excel (`.xlsx`).

## Funcionalidades
- Dashboard em abas (`Início`, `Resumo`, `Categorias`, `Alertas & Metas`, `Lançamentos`)
- Cards de resumo (entradas, saídas, saldo líquido e progresso de metas)
- Gráfico de gastos por categoria (Recharts) e alertas inteligentes
- Cadastro, edição (`PUT/PATCH`) e exclusão de transações via modal
- Exportação multi-aba em Excel com SheetJS (`Resumo`, `Transacoes`, `Metas`)
- Fundo estilizado com camada desfocada em `index.css`

## Stack
- **Front-end:** React, TypeScript, Vite, Tailwind CSS, Recharts, `xlsx` (SheetJS)
- **Back-end:** Node.js / Express (API REST em `http://localhost:3001`)

## Como rodar localmente

### 1. Back-end
```bash
cd backend
npm install
# Configure o .env a partir do .env.example
npm run dev
```

### 2. Front-end
```bash
cd frontend/web
npm install
npm run dev
```

## Variáveis de ambiente
Veja `frontend/web/.env.example` (ex.: `VITE_API_URL=http://localhost:3001`) e o `.env.example` do back-end.