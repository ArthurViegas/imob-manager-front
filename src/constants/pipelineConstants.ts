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

  /** Em Processo de Venda - Final stage where sales process is active */
  EmProcessoDeVenda = 7
}
