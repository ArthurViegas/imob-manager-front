export enum ProviderType {
  Rest = 1,
  Soap = 2,
  Csv = 3,
  Excel = 4,
  XmlFeed = 5,
  Ftp = 6,
  Sftp = 7,
  MockJson = 8,
  ConstrutoDeVendas = 9,
  PDF = 10,
}

export interface ProviderAccount {
  id: string
  companyId: string
  providerType: ProviderType
  displayName: string
  configJson: string
  isActive: boolean
  createdAt: string
  updatedAt?: string | null
}
