/**
 * Defines the mandatory pipeline stages that cannot be deleted.
 * These stages are seeded by default for each organization and have special behaviors.
 * Matches the backend MandatoryPipelineStage enum.
 */
export enum MandatoryPipelineStage {
  /** Aguardando Aceite - First stage where new leads await broker acceptance */
  AguardandoAceite = 0,

  /** Em Análise - Stage where lead analysis is performed, requires modal confirmation before moving leads */
  EmAnalise = 4,

  /** Financiamento Aprovado - Stage where financing is approved, allows sale generation */
  FinanciamentoAprovado = 6,

  /** Em Processo de Venda - Final stage where sales process is active */
  EmProcessoDeVenda = 7
}

/**
 * Defines the mandatory sales pipeline stages that cannot be deleted.
 * These stages are seeded by default for each organization and have special behaviors.
 */
export enum MandatorySalePipelineStage {
  /** Assinado Caixa - First stage where sales are initiated */
  AssinadoCaixa = 0,

  /** Em Processo - Stage where sales are being processed */
  EmProcesso = 1,

  /** Concluído - Final stage where sales are completed */
  Concluido = 2
}
