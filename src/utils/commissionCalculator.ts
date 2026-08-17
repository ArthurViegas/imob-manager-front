import { formatCurrency } from './formatters'

export interface CommissionCalculationResult {
  vgv: number
  propertyCommissionPercent: number
  brokerCommissionPercent: number
  taxPercent: number
  saleCommission: number
  brokerCommission: number
  realStateCommission: number
  tax: number
}

export class CommissionCalculator {
  private static readonly DEFAULT_TAX_PERCENT = 0.13 // 13% from appsettings.json

  /**
   * Calculate commission values based on VGV and percentages
   * Formulas from SPEC.md Section 9 - Commission Management
   */
  static calculate(
    vgv: number,
    propertyCommissionPercent: number,
    brokerCommissionPercent: number,
    taxPercent: number = CommissionCalculator.DEFAULT_TAX_PERCENT
  ): CommissionCalculationResult {
    const saleCommission = vgv * (propertyCommissionPercent / 100)
    const tax = saleCommission * taxPercent
    const brokerCommission = saleCommission * (brokerCommissionPercent / 100) * (1 - taxPercent)
    const realStateCommission = saleCommission * (1 - brokerCommissionPercent / 100) * (1 - taxPercent)

    return {
      vgv,
      propertyCommissionPercent,
      brokerCommissionPercent,
      taxPercent,
      saleCommission,
      brokerCommission,
      realStateCommission,
      tax,
    }
  }

  /**
   * Format commission result for display
   * Uses centralized formatCurrency helper from src/utils/formatters.ts
   */
  static formatForDisplay(result: CommissionCalculationResult): {
    saleCommissionFormatted: string
    brokerCommissionFormatted: string
    realStateCommissionFormatted: string
    taxFormatted: string
  } {
    return {
      saleCommissionFormatted: formatCurrency(result.saleCommission),
      brokerCommissionFormatted: formatCurrency(result.brokerCommission),
      realStateCommissionFormatted: formatCurrency(result.realStateCommission),
      taxFormatted: formatCurrency(result.tax),
    }
  }

  /**
   * Type guard to check if commission data is valid for calculation
   */
  static canCalculate(
    vgv: number | null | undefined,
    propertyCommissionPercent: number | null | undefined,
    brokerCommissionPercent: number | null | undefined
  ): boolean {
    return (
      vgv !== null &&
      vgv !== undefined &&
      !isNaN(vgv) &&
      vgv > 0 &&
      propertyCommissionPercent !== null &&
      propertyCommissionPercent !== undefined &&
      !isNaN(propertyCommissionPercent) &&
      brokerCommissionPercent !== null &&
      brokerCommissionPercent !== undefined &&
      !isNaN(brokerCommissionPercent)
    )
  }
}
