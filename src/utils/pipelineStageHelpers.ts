import type { PipelineStage } from '../types/pipelineStage'

/**
 * Normalizes a stage name for comparison: trims, lowercases and strips accents.
 * This is used because `PipelineStage.order` is not a stable identifier for a
 * specific stage - admins can freely reorder pipeline columns (and insert
 * custom columns) via the pipeline stage settings screen, which shifts every
 * `order` value. Matching by name is far more resilient since mandatory
 * stages are seeded with fixed names and cannot be deleted.
 */
export function normalizeStageName(name?: string | null): string {
  return (name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

export function isStageNamed(
  stage: Pick<PipelineStage, 'name'> | null | undefined,
  name: string
): boolean {
  return normalizeStageName(stage?.name) === normalizeStageName(name)
}

export function findStageByName<T extends Pick<PipelineStage, 'name'>>(
  stages: T[],
  name: string
): T | undefined {
  return stages.find((s) => isStageNamed(s, name))
}

// Mandatory Sales pipeline stage names (seeded by the backend, see
// `PipelineStageService.SalesDefaultStages`).
export const SALE_STAGE_ASSINADO_CAIXA = 'Assinado Caixa'
export const SALE_STAGE_CONCLUIDO = 'Concluído'
