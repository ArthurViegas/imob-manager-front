import React, { useEffect, useState } from 'react'
import { Modal, Button, Breadcrumb, Spin, Empty } from 'antd'
import { House, FolderSimple, CaretRight } from '@phosphor-icons/react'
import type { DriveFolder } from '../../../types/drive'
import { getDriveFolders } from '../../../services/driveService'
import { useThemeMode } from '../../../contexts/ThemeContext'

interface FolderPickerModalProps {
  open: boolean
  organizationId: string
  /** Folder (or file) being moved - its own subtree is hidden so it can't be moved into itself. */
  excludeFolderId?: string
  onCancel: () => void
  onConfirm: (targetFolderId: string | null) => void
}

const FolderPickerModal: React.FC<FolderPickerModalProps> = ({ open, organizationId, excludeFolderId, onCancel, onConfirm }) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'

  const [loading, setLoading] = useState(false)
  const [folders, setFolders] = useState<DriveFolder[]>([])
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{ id: string | null; name: string }>>([{ id: null, name: 'Raiz' }])

  const textColor = isDark ? '#E6ECFF' : '#1A1A2E'
  const borderColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)'

  const loadFolders = async (folderId: string | null) => {
    setLoading(true)
    try {
      const data = await getDriveFolders(organizationId, folderId || undefined)
      setFolders(excludeFolderId ? data.filter((f) => f.id !== excludeFolderId) : data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      setCurrentFolderId(null)
      setBreadcrumbs([{ id: null, name: 'Raiz' }])
      void loadFolders(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const handleOpenFolder = (folder: DriveFolder) => {
    setCurrentFolderId(folder.id)
    setBreadcrumbs([...breadcrumbs, { id: folder.id, name: folder.name }])
    void loadFolders(folder.id)
  }

  const handleBreadcrumbClick = (folderId: string | null) => {
    const index = breadcrumbs.findIndex((b) => b.id === folderId)
    setBreadcrumbs(breadcrumbs.slice(0, index + 1))
    setCurrentFolderId(folderId)
    void loadFolders(folderId)
  }

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      title={<span style={{ color: textColor }}>Mover para...</span>}
      footer={[
        <Button key="cancel" onClick={onCancel}>Cancelar</Button>,
        <Button key="confirm" type="primary" onClick={() => onConfirm(currentFolderId)}>
          Mover para esta pasta
        </Button>
      ]}
    >
      <Breadcrumb
        separator={<CaretRight size={12} />}
        items={breadcrumbs.map((crumb) => ({
          title: (
            <span onClick={() => handleBreadcrumbClick(crumb.id)} style={{ cursor: 'pointer', color: textColor }}>
              {crumb.id === null ? <House size={14} /> : crumb.name}
            </span>
          )
        }))}
        style={{ marginBottom: 16 }}
      />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '32px' }}>
          <Spin />
        </div>
      ) : folders.length === 0 ? (
        <Empty description="Nenhuma subpasta aqui" />
      ) : (
        <div style={{ maxHeight: 320, overflow: 'auto' }}>
          {folders.map((folder) => (
            <div
              key={folder.id}
              onClick={() => handleOpenFolder(folder)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 12px',
                borderRadius: 6,
                cursor: 'pointer',
                color: textColor,
                border: `1px solid ${borderColor}`,
                marginBottom: 6
              }}
            >
              <FolderSimple size={18} weight="fill" color="#FF7A18" />
              {folder.name}
            </div>
          ))}
        </div>
      )}
    </Modal>
  )
}

export default FolderPickerModal
