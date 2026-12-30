export type TipoTransacao = "entrada" | "saida";
export type TipoMeta = "reserva" | "divida" | "teto_categoria";
export type SeveridadeAlerta = "info" | "atencao" | "critico";

export interface Transacao {
  id: number;
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  categoria: string;
  origem_ia: number;
  data_iso: string;
}

export interface NovaTransacaoInput {
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  categoria?: string;
  data_iso: string;
}

export interface Meta {
  id: number;
  titulo: string;
  tipo: TipoMeta;
  categoria: string | null;
  valor_alvo: number;
  valor_atual: number;
  prazo_iso: string | null;
}

export interface AlertaItem {
  mensagem: string;
  severidade: SeveridadeAlerta;
  categoria?: string;
}