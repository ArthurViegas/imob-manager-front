// Lead form constants - stored as strings to preserve original values
export const GENDER_OPTIONS = [
  { value: 'MASCULINO', label: 'Masculino' },
  { value: 'FEMININO', label: 'Feminino' },
  { value: 'CASAL', label: 'Casal' },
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
  { value: 'MOTORISTA_APLICATIVO', label: 'Motorista de aplicativo' },
]

// Single source of truth for "Origem do Lead": used by the pipeline/management
// origin filter, manual lead creation/edit, and by the backend normalizer
// (Utils/LeadOriginResolver.cs) that maps integration abbreviations (ig, fb,
// wpp, etc.) into these same values. WHATSAPP/INSTAGRAM/FACEBOOK/SITE/OUTRO
// values must stay in sync with that resolver.
export const LEAD_ORIGIN_OPTIONS = [
  { value: 'WHATSAPP', label: 'WhatsApp' },
  { value: 'INSTAGRAM', label: 'Instagram' },
  { value: 'FACEBOOK', label: 'Facebook' },
  { value: 'SITE', label: 'Site' },
  { value: 'ROLETA', label: 'Roleta' },
  { value: 'ANUNCIO_PESSOAL', label: 'Anúncio Pessoal' },
  { value: 'INDICACAO', label: 'Indicação' },
  { value: 'LISTA', label: 'Lista' },
  { value: 'LIGACAO', label: 'Ligação' },
  { value: 'LEAD_DOUGLAS', label: 'Lead Douglas' },
  { value: 'LINKTREE_IMOB', label: 'Linktree Imob' },
  { value: 'NETWORKING', label: 'Networking' },
  { value: 'ACAO_EXTERNA', label: 'Ação Externa' },
  { value: 'OUTRO', label: 'Outro' },
  { value: 'MANUAL', label: 'Não informado (legado)', disabled: true },
]

export const getLeadOriginLabel = (leadOrigin?: string | null): string | null => {
  if (!leadOrigin) return null
  const option = LEAD_ORIGIN_OPTIONS.find((o) => o.value === leadOrigin)
  return option?.label ?? leadOrigin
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
  { value: 'EVELYN', label: 'Evelyn' },
  { value: 'CENTRO', label: 'Centro' },
  { value: 'CASA_NOVA', label: 'Casa Nova' },
  { value: 'CONSTRUTORA', label: 'Construtora' },
  { value: 'FIUZA', label: 'Fiuza' },
]

// Helper functions to get label from value
export const getLabelFromValue = (options: Array<{ value: string; label: string }>, value: string | undefined): string => {
  if (!value) return '-'
  const option = options.find(opt => opt.value === value)
  return option ? option.label : value
}
