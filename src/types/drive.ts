export interface DriveFolder {
  id: string
  organizationId: string
  parentFolderId?: string
  name: string
  createdAt: string
  updatedAt?: string
  status: boolean
}

export interface DriveFile {
  id: string
  organizationId: string
  folderId?: string
  name: string
  originalFileName: string
  storageKey: string
  fileSize: number
  contentType: string
  uploadedByUserId?: string
  uploadedByUserName?: string
  webViewLink?: string
  thumbnailLink?: string
  iconLink?: string
  createdAt: string
  updatedAt?: string
  status: boolean
}

export interface DriveItem {
  type: 'folder' | 'file'
  item: DriveFolder | DriveFile
}

export interface CreateDriveFolderDTO {
  name: string
  parentFolderId?: string
}

export interface UpdateDriveFolderDTO {
  name: string
  parentFolderId?: string
}

export interface UpdateDriveFileDTO {
  name: string
  folderId?: string
}