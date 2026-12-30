import { GoogleGenAI } from "@google/genai";

const CATEGORIAS = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Saúde",
  "Lazer",
  "Educação",
  "Dívidas",
  "Salário/Renda",
  "Outros",
] as const;

function categorizarPorRegras(descricao: string, tipo: "entrada" | "saida"): string {
  const texto = descricao.toLowerCase();
  if (tipo === "entrada" || /salario|salário|pix recebido|freela|renda/.test(texto)) {
    return "Salário/Renda";
  }
  if (/mercado|assai|carrefour|ifood|restaurante|lanche|padaria|café|cafe/.test(texto)) {
    return "Alimentação";
  }
  if (/uber|99|metro|metrô|onibus|ônibus|gasolina|combustivel|estacionamento/.test(texto)) {
    return "Transporte";
  }
  if (/aluguel|energia|luz|agua|água|internet|condominio|condomínio/.test(texto)) {
    return "Moradia";
  }
  if (/farmacia|farmácia|medico|médico|consulta|exame|academia/.test(texto)) {
    return "Saúde";
  }
  if (/cinema|show|netflix|spotify|jogo|viagem|bar/.test(texto)) {
    return "Lazer";
  }
  if (/curso|livro|faculdade|fatec|mensalidade|material/.test(texto)) {
    return "Educação";
  }
  if (/cartao|cartão|fatura|emprestimo|empréstimo|parcela|juros/.test(texto)) {
    return "Dívidas";
  }
  return "Outros";
}

export async function categorizarTransacao(
  descricao: string,
  valor: number,
  tipo: "entrada" | "saida"
): Promise<{ categoria: string; origem_ia: boolean }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return { categoria: categorizarPorRegras(descricao, tipo), origem_ia: false };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Classifique esta transação financeira em EXATAMENTE uma das categorias abaixo:
${CATEGORIAS.join(", ")}.

Responda SOMENTE com o nome exato da categoria, sem ponto final e sem explicações.

Descrição: ${descricao}
Valor: ${valor}
Tipo: ${tipo}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const sugestao = (response.text || "").trim();
    const valida = CATEGORIAS.find((c) => c.toLowerCase() === sugestao.toLowerCase());
    if (valida) {
      return { categoria: valida, origem_ia: true };
    }
  } catch (err) {
    console.warn("Fallback para regras locais:", err);
  }

  return { categoria: categorizarPorRegras(descricao, tipo), origem_ia: false };
}