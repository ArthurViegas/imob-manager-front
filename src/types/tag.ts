export type TagScope = 'Lead' | 'Sale'

export interface Tag {
  id: string
  name: string
  color: string
  description?: string
  scope?: TagScope
  createdAt: string
  updatedAt?: string
}
