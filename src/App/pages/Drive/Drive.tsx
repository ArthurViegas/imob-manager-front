import React, { useEffect, useState, useCallback } from 'react'
import { Layout, Button, Empty, Spin, Breadcrumb, Input, Select, Dropdown, Upload } from 'antd'
import type { MenuProps, UploadProps } from 'antd'
import {
  FolderSimple, FolderPlus, UploadSimple, DownloadSimple,
  House, CaretRight, MagnifyingGlass, DotsThreeVertical, PencilSimple, TrashSimple,
  ArrowsOutCardinal, Eye, FileImage, FilePdf, FileXls, FileDoc, FileText, FileAudio, FileVideo, File as FileIcon
} from '@phosphor-icons/react'
import { useAuth } from '../../../contexts/AuthContext'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import type { DriveFolder, DriveFile } from '../../../types/drive'
import {
  getDriveFolders, getDriveFiles, createDriveFolder, uploadDriveFile, downloadDriveFile,
  updateDriveFolder, deleteDriveFolder, updateDriveFile, deleteDriveFile,
  searchDriveFolders, searchDriveFiles, filterDriveFilesByContentType
} from '../../../services/driveService'
import NameModal from './NameModal'
import FolderPickerModal from './FolderPickerModal'
import FilePreviewModal from './FilePreviewModal'

const { Sider, Content } = Layout

type RenameTarget = { kind: 'folder' | 'file'; id: string; name: string; folderId?: string }
type MoveTarget = { kind: 'folder' | 'file'; id: string; name: string }

const TYPE_FILTERS: Array<{ label: string; value: string }> = [
  { label: 'Todos os tipos', value: '' },
  { label: 'Imagens', value: 'image' },
  { label: 'PDFs', value: 'pdf' },
  { label: 'Documentos', value: 'word' },
  { label: 'Planilhas', value: 'sheet' }
]

const getFileIcon = (contentType: string, name: string) => {
  const type = (contentType || '').toLowerCase()
  const lowerName = name.toLowerCase()
  const size = 32

  if (type.startsWith('image/')) return <FileImage size={size} color="#4C9AFF" />
  if (type === 'application/pdf' || lowerName.endsWith('.pdf')) return <FilePdf size={size} color="#F5484B" />
  if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls') || lowerName.endsWith('.csv') || type.includes('sheet') || type === 'application/vnd.ms-excel') {
    return <FileXls size={size} color="#3AA76D" />
  }
  if (lowerName.endsWith('.docx') || lowerName.endsWith('.doc') || type.includes('word')) return <FileDoc size={size} color="#4C6EF5" />
  if (type.startsWith('text/')) return <FileText size={size} color="#9AA5C0" />
  if (type.startsWith('audio/')) return <FileAudio size={size} color="#B37FEB" />
  if (type.startsWith('video/')) return <FileVideo size={size} color="#FF9F43" />
  return <FileIcon size={size} color="#9AA5C0" />
}

const formatBytes = (bytes: number) => {
  if (!bytes) return '0 KB'
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let unitIndex = 0
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex++
  }
  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`
}

const getErrorMessage = (error: unknown, fallback: string) => {
  const maybeAxios = error as { response?: { data?: { message?: string } } }
  return maybeAxios?.response?.data?.message || fallback
}

const Drive: React.FC = () => {
  const { tenant, user, loading: authLoading } = useAuth()
  const { mode } = useThemeMode()
  const ui = useUiFeedback()
  const isDark = mode === 'dark'

  const [folders, setFolders] = useState<DriveFolder[]>([])
  const [files, setFiles] = useState<DriveFile[]>([])
  const [loading, setLoading] = useState(false)
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id: string | null; name: string }>>([{ id: null, name: 'Raiz' }])

  const [searchInput, setSearchInput] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const [createFolderOpen, setCreateFolderOpen] = useState(false)
  const [renameTarget, setRenameTarget] = useState<RenameTarget | null>(null)
  const [moveTarget, setMoveTarget] = useState<MoveTarget | null>(null)
  const [previewFile, setPreviewFile] = useState<DriveFile | null>(null)
  const [uploading, setUploading] = useState(false)

  const isBrowsingMode = !activeSearch && !typeFilter

  const getOrganizationId = useCallback(() => {
    if (user?.organizationId) return user.organizationId
    if (tenant?.organizationId) return tenant.organizationId
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        if (parsedUser?.organizationId) return parsedUser.organizationId
      } catch {
        return ''
      }
    }
    const storedTenant = localStorage.getItem('tenant')
    if (storedTenant) {
      try {
        return JSON.parse(storedTenant)?.organizationId || ''
      } catch {
        return ''
      }
    }
    return ''
  }, [user, tenant])

  const organizationId = getOrganizationId()

  const loadContents = useCallback(async (folderId?: string) => {
    const effectiveOrgId = getOrganizationId()
    if (!effectiveOrgId) return

    setLoading(true)
    try {
      if (activeSearch) {
        const [folderResults, fileResults] = await Promise.all([
          searchDriveFolders(effectiveOrgId, activeSearch),
          searchDriveFiles(effectiveOrgId, activeSearch)
        ])
        setFolders(folderResults)
        setFiles(typeFilter ? fileResults.filter((f) => f.contentType.toLowerCase().includes(typeFilter)) : fileResults)
        return
      }

      if (typeFilter) {
        const fileResults = await filterDriveFilesByContentType(effectiveOrgId, typeFilter)
        setFolders([])
        setFiles(fileResults)
        return
      }

      const [folderResults, fileResults] = await Promise.all([
        getDriveFolders(effectiveOrgId, folderId),
        getDriveFiles(effectiveOrgId, folderId)
      ])
      setFolders(folderResults)
      setFiles(fileResults)
    } catch {
      ui.error('Erro ao carregar conteúdo')
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSearch, typeFilter])

  useEffect(() => {
    if (!authLoading) {
      void loadContents(currentFolderId || undefined)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, tenant, activeSearch, typeFilter])

  // Debounce search input -> activeSearch
  useEffect(() => {
    const handle = setTimeout(() => {
      setActiveSearch(searchInput.trim())
    }, 400)
    return () => clearTimeout(handle)
  }, [searchInput])

  const clearSearchAndFilter = () => {
    setSearchInput('')
    setActiveSearch('')
    setTypeFilter('')
  }

  const handleFolderClick = (folder: DriveFolder) => {
    clearSearchAndFilter()
    setCurrentFolderId(folder.id)
    setBreadcrumbs((prev) => [...prev, { id: folder.id, name: folder.name }])
    void loadContents(folder.id)
  }

  const handleBreadcrumbClick = (folderId: string | null) => {
    clearSearchAndFilter()
    setCurrentFolderId(folderId)
    setBreadcrumbs((prev) => {
      const index = prev.findIndex((b) => b.id === folderId)
      return prev.slice(0, index + 1)
    })
    void loadContents(folderId || undefined)
  }

  const handleCreateFolder = async (name: string) => {
    const effectiveOrgId = getOrganizationId()
    if (!effectiveOrgId) {
      ui.error('Não foi possível identificar a organização')
      return
    }
    try {
      await createDriveFolder(effectiveOrgId, { name, parentFolderId: currentFolderId || undefined })
      ui.success('Pasta criada com sucesso')
      setCreateFolderOpen(false)
      void loadContents(currentFolderId || undefined)
    } catch (error) {
      ui.error(getErrorMessage(error, 'Erro ao criar pasta'))
    }
  }

  const handleUploadFiles: UploadProps['beforeUpload'] = (file) => {
    void handleUpload(file as unknown as File)
    return false
  }

  const handleUpload = async (file: File) => {
    const effectiveOrgId = getOrganizationId()
    if (!effectiveOrgId) {
      ui.error('Não foi possível identificar a organização')
      return
    }
    setUploading(true)
    try {
      await uploadDriveFile(effectiveOrgId, file, currentFolderId || undefined)
      ui.success(`"${file.name}" enviado com sucesso`)
      void loadContents(currentFolderId || undefined)
    } catch (error) {
      ui.error(getErrorMessage(error, `Erro ao enviar "${file.name}"`))
    } finally {
      setUploading(false)
    }
  }

  const handleDownload = async (file: DriveFile) => {
    try {
      const blob = await downloadDriveFile(file.id)
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = file.originalFileName || file.name
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch {
      ui.error('Erro ao baixar arquivo')
    }
  }

  const handleRenameSubmit = async (name: string) => {
    if (!renameTarget) return
    try {
      if (renameTarget.kind === 'folder') {
        await updateDriveFolder(renameTarget.id, { name })
      } else {
        await updateDriveFile(renameTarget.id, { name, folderId: renameTarget.folderId })
      }
      ui.success('Renomeado com sucesso')
      setRenameTarget(null)
      void loadContents(currentFolderId || undefined)
    } catch (error) {
      ui.error(getErrorMessage(error, 'Erro ao renomear'))
    }
  }

  const handleMoveConfirm = async (targetFolderId: string | null) => {
    if (!moveTarget) return
    try {
      if (moveTarget.kind === 'folder') {
        await updateDriveFolder(moveTarget.id, { name: moveTarget.name, parentFolderId: targetFolderId || undefined })
      } else {
        await updateDriveFile(moveTarget.id, { name: moveTarget.name, folderId: targetFolderId || undefined })
      }
      ui.success('Movido com sucesso')
      setMoveTarget(null)
      void loadContents(currentFolderId || undefined)
    } catch (error) {
      ui.error(getErrorMessage(error, 'Erro ao mover'))
    }
  }

  const handleDeleteFolder = (folder: DriveFolder) => {
    ui.confirm({
      title: 'Excluir pasta',
      content: `Tem certeza que deseja excluir a pasta "${folder.name}"?`,
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteDriveFolder(folder.id)
          ui.success('Pasta excluída com sucesso')
          void loadContents(currentFolderId || undefined)
        } catch (error) {
          ui.error(getErrorMessage(error, 'A pasta precisa estar vazia para ser excluída'))
        }
      }
    })
  }

  const handleDeleteFile = (file: DriveFile) => {
    ui.confirm({
      title: 'Excluir arquivo',
      content: `Tem certeza que deseja excluir "${file.name}"?`,
      okText: 'Excluir',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await deleteDriveFile(file.id)
          ui.success('Arquivo excluído com sucesso')
          void loadContents(currentFolderId || undefined)
        } catch (error) {
          ui.error(getErrorMessage(error, 'Erro ao excluir arquivo'))
        }
      }
    })
  }

  const folderMenuItems = (folder: DriveFolder): MenuProps['items'] => [
    { key: 'rename', label: 'Renomear', icon: <PencilSimple size={14} />, onClick: () => setRenameTarget({ kind: 'folder', id: folder.id, name: folder.name }) },
    { key: 'move', label: 'Mover', icon: <ArrowsOutCardinal size={14} />, onClick: () => setMoveTarget({ kind: 'folder', id: folder.id, name: folder.name }) },
    { type: 'divider' },
    { key: 'delete', label: 'Excluir', icon: <TrashSimple size={14} />, danger: true, onClick: () => handleDeleteFolder(folder) }
  ]

  const fileMenuItems = (file: DriveFile): MenuProps['items'] => [
    { key: 'preview', label: 'Visualizar', icon: <Eye size={14} />, onClick: () => setPreviewFile(file) },
    { key: 'download', label: 'Baixar', icon: <DownloadSimple size={14} />, onClick: () => handleDownload(file) },
    { key: 'rename', label: 'Renomear', icon: <PencilSimple size={14} />, onClick: () => setRenameTarget({ kind: 'file', id: file.id, name: file.name, folderId: file.folderId }) },
    { key: 'move', label: 'Mover', icon: <ArrowsOutCardinal size={14} />, onClick: () => setMoveTarget({ kind: 'file', id: file.id, name: file.name }) },
    { type: 'divider' },
    { key: 'delete', label: 'Excluir', icon: <TrashSimple size={14} />, danger: true, onClick: () => handleDeleteFile(file) }
  ]

  const textColor = isDark ? '#E6ECFF' : '#1A1A2E'
  const mutedColor = isDark ? '#6B7599' : '#9AA5C0'
  const surfaceColor = isDark ? '#0D1126' : '#FFFFFF'
  const borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)'
  const baseBg = isDark ? '#080C1A' : '#F7F7F7'

  const cardStyle: React.CSSProperties = {
    padding: '16px 12px',
    background: surfaceColor,
    border: `1px solid ${borderColor}`,
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'border-color 0.2s, transform 0.15s',
    textAlign: 'center',
    position: 'relative'
  }

  return (
    <Layout style={{ minHeight: '100vh', background: baseBg }}>
      <Sider width={230} style={{ background: surfaceColor, borderRight: `1px solid ${borderColor}` }}>
        <div style={{ padding: '20px 20px 12px' }}>
          <h3 style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: mutedColor, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Pastas
          </h3>
        </div>
        <div style={{ padding: '0 12px' }}>
          <div
            onClick={() => handleBreadcrumbClick(null)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', marginBottom: 4,
              borderRadius: '6px', cursor: 'pointer', color: textColor,
              background: currentFolderId === null && isBrowsingMode ? (isDark ? 'rgba(255,122,24,0.12)' : 'rgba(255,122,24,0.08)') : 'transparent'
            }}
          >
            <House size={16} />
            <span style={{ fontSize: '13px' }}>Raiz</span>
          </div>
          {isBrowsingMode && folders.map((folder) => (
            <div
              key={folder.id}
              onClick={() => handleFolderClick(folder)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', marginBottom: 2,
                color: textColor, cursor: 'pointer', borderRadius: '6px', fontSize: '13px',
                background: currentFolderId === folder.id ? (isDark ? 'rgba(255,122,24,0.12)' : 'rgba(255,122,24,0.08)') : 'transparent'
              }}
            >
              <FolderSimple size={16} weight="fill" color="#FF7A18" />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{folder.name}</span>
            </div>
          ))}
        </div>
      </Sider>

      <Layout>
        <Content style={{ padding: '24px' }}>
          <div style={{ marginBottom: '16px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            {isBrowsingMode ? (
              <Breadcrumb
                separator={<CaretRight size={12} color={mutedColor} />}
                items={breadcrumbs.map((crumb) => ({
                  title: (
                    <span onClick={() => handleBreadcrumbClick(crumb.id)} style={{ cursor: 'pointer', color: textColor, fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
                      {crumb.id === null ? <House size={14} /> : crumb.name}
                    </span>
                  )
                }))}
              />
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: mutedColor, fontSize: 13 }}>
                Resultados {activeSearch ? `para "${activeSearch}"` : 'filtrados'}
                <Button size="small" type="link" onClick={clearSearchAndFilter}>Limpar</Button>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Input
                placeholder="Buscar arquivos e pastas"
                prefix={<MagnifyingGlass size={14} color={mutedColor} />}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                style={{ width: 220 }}
                allowClear
              />
              <Select
                value={typeFilter}
                onChange={setTypeFilter}
                options={TYPE_FILTERS}
                style={{ width: 150 }}
              />
              <Button
                icon={<FolderPlus size={16} />}
                onClick={() => setCreateFolderOpen(true)}
                disabled={!organizationId}
              >
                Nova Pasta
              </Button>
              <Upload beforeUpload={handleUploadFiles} showUploadList={false} disabled={!organizationId || uploading} multiple>
                <Button type="primary" icon={<UploadSimple size={16} />} loading={uploading}>
                  Upload
                </Button>
              </Upload>
            </div>
          </div>

          {loading || authLoading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
              <Spin size="large" />
            </div>
          ) : !organizationId ? (
            <Empty description="Não foi possível carregar informações da organização. Por favor, faça login novamente." />
          ) : folders.length === 0 && files.length === 0 ? (
            <Empty description={isBrowsingMode ? 'Nenhum arquivo ou pasta. Crie uma pasta ou faça upload de arquivos.' : 'Nenhum resultado encontrado.'} />
          ) : (
            <div>
              {folders.length > 0 && (
                <div style={{ marginBottom: '28px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: mutedColor, marginBottom: 12 }}>
                    Pastas
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '14px' }}>
                    {folders.map((folder) => (
                      <div
                        key={folder.id}
                        onClick={() => handleFolderClick(folder)}
                        style={cardStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#FF7A18' }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor }}
                      >
                        <div style={{ position: 'absolute', top: 6, right: 6 }} onClick={(e) => e.stopPropagation()}>
                          <Dropdown menu={{ items: folderMenuItems(folder) }} trigger={['click']}>
                            <Button type="text" size="small" icon={<DotsThreeVertical size={18} color={mutedColor} />} />
                          </Dropdown>
                        </div>
                        <FolderSimple size={36} weight="fill" color="#FF7A18" />
                        <div style={{ fontSize: '13px', color: textColor, marginTop: 8, wordBreak: 'break-word' }}>
                          {folder.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {files.length > 0 && (
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: mutedColor, marginBottom: 12 }}>
                    Arquivos
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '14px' }}>
                    {files.map((file) => (
                      <div
                        key={file.id}
                        onDoubleClick={() => setPreviewFile(file)}
                        style={cardStyle}
                        onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#FF7A18' }}
                        onMouseLeave={(e) => { e.currentTarget.style.borderColor = borderColor }}
                      >
                        <div style={{ position: 'absolute', top: 6, right: 6 }} onClick={(e) => e.stopPropagation()}>
                          <Dropdown menu={{ items: fileMenuItems(file) }} trigger={['click']}>
                            <Button type="text" size="small" icon={<DotsThreeVertical size={18} color={mutedColor} />} />
                          </Dropdown>
                        </div>
                        {getFileIcon(file.contentType, file.name)}
                        <div style={{ fontSize: '13px', color: textColor, marginTop: 8, wordBreak: 'break-word' }}>
                          {file.name}
                        </div>
                        <div style={{ fontSize: '11px', color: mutedColor, marginTop: 4 }}>
                          {formatBytes(file.fileSize)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </Content>
      </Layout>

      <NameModal
        open={createFolderOpen}
        title="Nova pasta"
        okText="Criar"
        onCancel={() => setCreateFolderOpen(false)}
        onSubmit={handleCreateFolder}
      />

      <NameModal
        open={!!renameTarget}
        title={renameTarget?.kind === 'folder' ? 'Renomear pasta' : 'Renomear arquivo'}
        okText="Salvar"
        initialName={renameTarget?.name}
        onCancel={() => setRenameTarget(null)}
        onSubmit={handleRenameSubmit}
      />

      <FolderPickerModal
        open={!!moveTarget}
        organizationId={organizationId}
        excludeFolderId={moveTarget?.kind === 'folder' ? moveTarget.id : undefined}
        onCancel={() => setMoveTarget(null)}
        onConfirm={handleMoveConfirm}
      />

      <FilePreviewModal
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={handleDownload}
      />
    </Layout>
  )
}

export default Drive
