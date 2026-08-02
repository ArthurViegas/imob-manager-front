// Lead form constants - stored as strings to preserve original values
export const GENDER_OPTIONS = [
  { value: 'MASCULINO', label: 'Masculino' },
  { value: 'FEMININO', label: 'Feminino' },
  { value: 'CASAL', label: 'Casal' },
]

export const AGE_RANGE_OPTIONS = [
  { value: '18-20', label: '18-20' },
  { value: '21-25', label: '21-25' },
  { value: '26-30', label: '26-30' },
  { value: '31-35', label: '31-35' },
  { value: '36-40', label: '36-40' },
  { value: '41-50', label: '41-50' },
  { value: '51+', label: '51+' },
]

export const CITY_OPTIONS = [
  { value: 'ALVORADA', label: 'Alvorada' },
  { value: 'CACHOEIRINHA', label: 'Cachoeirinha' },
  { value: 'CANOAS', label: 'Canoas' },
  { value: 'ELDORADO_DO_SUL', label: 'Eldorado do Sul' },
  { value: 'ESTEIO', label: 'Esteio' },
  { value: 'GRAVATAI', label: 'Gravataí' },
  { value: 'GUAIBA', label: 'Guaíba' },
  { value: 'NOVA_HARTZ', label: 'Nova Hartz' },
  { value: 'NOVO_HAMBURGO', label: 'Novo Hamburgo' },
  { value: 'POA_ZN', label: 'POA ZN' },
  { value: 'POA_ZS', label: 'POA ZS' },
  { value: 'SAO_LEOPOLDO', label: 'São Leopoldo' },
  { value: 'SAPUCAIA_DO_SUL', label: 'Sapucaia do Sul' },
  { value: 'VIAMAO', label: 'Viamão' },
  { value: 'OUTRAS', label: 'Outras' },
]

export const INCOME_RANGE_OPTIONS = [
  { value: '1501-1650', label: '1501-1650' },
  { value: '1651-1750', label: '1651-1750' },
  { value: '1751-1850', label: '1751-1850' },
  { value: '1851-2000', label: '1851-2000' },
  { value: '2001-2200', label: '2001-2200' },
  { value: '2201-2400', label: '2201-2400' },
  { value: '2401-2600', label: '2401-2600' },
  { value: '2601-2800', label: '2601-2800' },
  { value: '2801-3000', label: '2801-3000' },
  { value: '3001-3500', label: '3001-3500' },
  { value: '3501-4000', label: '3501-4000' },
  { value: '4001-4500', label: '4001-4500' },
  { value: '4501-5000', label: '4501-5000' },
  { value: '5000+', label: '5000+' },
  { value: '10000+', label: '10000+' },
]

export const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'CLT', label: 'CLT' },
  { value: 'EMPRESARIO', label: 'Empresário' },
  { value: 'AUTONOMO_MB', label: 'Autônomo MB' },
  { value: 'FUNCIONARIO_P', label: 'Funcionário P' },
  { value: 'ESTAGIO', label: 'Estágio' },
  { value: 'MILITAR', label: 'Militar' },
  { value: 'RENDA_MISTA', label: 'Renda Mista' },
  { value: 'ASSISTIDA', label: 'Assistida' },
  { value: 'AUTONOMO_IRPF', label: 'Autônomo IRPF' },
  { value: 'APOSENTADO_PENSIONISTA', label: 'Aposentado - Pensionista' },
]

export const LEAD_ORIGIN_OPTIONS = [
  { value: 'ROLETA', label: 'Roleta' },
  { value: 'ANUNCIO_PESSOAL', label: 'Anúncio Pessoal' },
  { value: 'INDICACAO', label: 'Indicação' },
  { value: 'LISTA', label: 'Lista' },
  { value: 'LIGACAO', label: 'Ligação' },
  { value: 'INSTAGRAM', label: 'Instagram' },
  { value: 'LEAD_DOUGLAS', label: 'Lead Douglas' },
  { value: 'LINKTREE_IMOB', label: 'Linktree Imob' },
  { value: 'NETWORKING', label: 'Networking' },
  { value: 'ACAO_EXTERNA', label: 'Ação Externa' },
]

export const PRIORITY_OPTIONS = [
  { value: 'BAIXA', label: 'Baixa' },
  { value: 'MEDIA', label: 'Média' },
  { value: 'ALTA', label: 'Alta' },
]

export const PRIORITY_COLORS: Record<string, string> = {
  'BAIXA': '#52c41a',
  'MEDIA': '#faad14',
  'ALTA': '#f5222d',
}

export const ANALYSIS_STATUS_OPTIONS = [
  { value: 'EM_ANALISE', label: 'Em Análise' },
  { value: 'OUTRO', label: 'Outro' },
]

export const BUILDER_NAME_OPTIONS = [
  { value: 'VASCO', label: 'Vasco' },
  { value: 'TENDA', label: 'Tenda' },
  { value: 'MRV', label: 'MRV' },
  { value: 'LYX', label: 'LYX' },
  { value: 'MORANA', label: 'Morana' },
  { value: 'BOLOGNESI', label: 'Bolognesi' },
  { value: 'APICE', label: 'Ápice' },
  { value: 'VIEZZER', label: 'Viezzer' },
  { value: 'BELMAIS', label: 'Belmais' },
  { value: 'LOTTICI', label: 'Lottici' },
  { value: 'SALIS', label: 'Salis' },
  { value: 'FLEX', label: 'Flex' },
  { value: 'RNI', label: 'RNI' },
  { value: 'ENGEFORTES', label: 'Engefortes' },
  { value: 'VIVANZI', label: 'Vivanzi' },
  { value: 'BALIZA', label: 'Baliza' },
  { value: 'LOTUS', label: 'Lotus' },
  { value: 'OPEN', label: 'Open' },
  { value: 'ESEN', label: 'Esen' },
  { value: 'AVULSO', label: 'Avulso' },
]

export const CCA_OPTIONS = [
  { value: 'H2', label: 'H2' },
  { value: 'EVERTON', label: 'Everton' },
  { value: 'PRIORIZA', label: 'Prioriza' },
  { value: 'REALIZAR', label: 'Realizar' },
  { value: 'CENTRO', label: 'Centro' },
  { value: 'CASA_NOVA', label: 'Casa Nova' },
  { value: 'CONSTRUTORA', label: 'Construtora' },
]

// Helper functions to get label from value
export const getLabelFromValue = (options: Array<{ value: string; label: string }>, value: string | undefined): string => {
  if (!value) return '-'
  const option = options.find(opt => opt.value === value)
  return option ? option.label : value
}
