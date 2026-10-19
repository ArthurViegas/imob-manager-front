/**
 * Stable semantic codes for required pipeline stages.
 * These are system-level codes and must not be hardcoded as IDs.
 * The actual Id values come from the backend's RequiredStageTypes table.
 */
export const REQUIRED_STAGE_CODES = {
  LeadEntry: 'LEAD_ENTRY',
  LeadAccepted: 'LEAD_ACCEPTED',
  LeadRequiresUpdate: 'LEAD_REQUIRES_UPDATE',
  LeadInAnalysis: 'LEAD_IN_ANALYSIS',
  // Compatibility codes for organizations before the response-stage migration.
  LeadNoResponse: 'LEAD_NO_RESPONSE',
  LeadStoppedResponding: 'LEAD_STOPPED_RESPONDING',
  LeadVisit: 'LEAD_VISIT',
  LeadClosing: 'LEAD_CLOSING',
  Qualification: 'QUALIFICATION',
  CompanySigned: 'COMPANY_SIGNED',
  LeadLost: 'LEAD_LOST',
} as const

export type RequiredStageCode = typeof REQUIRED_STAGE_CODES[keyof typeof REQUIRED_STAGE_CODES]

/**
 * @deprecated Use REQUIRED_STAGE_CODES and the stage's requiredStageType instead.
 * Kept for backwards compatibility while the frontend migrates to semantic stage codes.
 */
export enum MandatoryPipelineStage {
  AguardandoAceite = 0,
  EmAtendimento = 1,
  EmAnalise = 4,
  AssinadoConstrutora = 6,
}
