/**
 * Format CPF string to XXX.XXX.XXX-XX format
 * @param value - CPF string (can be with or without formatting)
 * @returns Formatted CPF string
 */
export const formatCPF = (value: string): string => {
  if (!value) return ''
  
  // Remove all non-numeric characters
  const numbers = value.replace(/\D/g, '')
  
  // Limit to 11 digits
  const cpf = numbers.slice(0, 11)
  
  // Apply formatting
  if (cpf.length <= 3) {
    return cpf
  } else if (cpf.length <= 6) {
    return `${cpf.slice(0, 3)}.${cpf.slice(3)}`
  } else if (cpf.length <= 9) {
    return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6)}`
  } else {
    return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`
  }
}

/**
 * Remove CPF formatting, returning only numbers
 * @param value - Formatted CPF string
 * @returns CPF string with only numbers
 */
export const unformatCPF = (value: string): string => {
  if (!value) return ''
  return value.replace(/\D/g, '')
}
