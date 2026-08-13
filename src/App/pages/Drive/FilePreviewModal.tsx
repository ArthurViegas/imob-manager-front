import React, { useEffect, useMemo, useState } from 'react'
import { Modal, Spin, Empty, Button, Tabs } from 'antd'
import { DownloadSimple, ArrowSquareOut } from '@phosphor-icons/react'
import * as XLSX from 'xlsx'
import * as mammoth from 'mammoth'
import type { DriveFile } from '../../../types/drive'
import { downloadDriveFile } from '../../../services/driveService'
import { useThemeMode } from '../../../contexts/ThemeContext'

interface FilePreviewModalProps {
  file: DriveFile | null
  onClose: () => void
  onDownload: (file: DriveFile) => void
}

type PreviewKind = 'image' | 'pdf' | 'spreadsheet' | 'document' | 'text' | 'google-native' | 'unsupported'

const getPreviewKind = (contentType: string, name: string): PreviewKind => {
  const lowerName = name.toLowerCase()
  const type = (contentType || '').toLowerCase()

  // Google native types
  if (type === 'application/vnd.google-apps.spreadsheet') return 'google-native'
  if (type === 'application/vnd.google-apps.document') return 'google-native'
  if (type === 'application/vnd.google-apps.presentation') return 'google-native'
  if (type === 'application/vnd.google-apps.map') return 'google-native'

  // Regular file types
  if (type.startsWith('image/')) return 'image'
  if (type === 'application/pdf' || lowerName.endsWith('.pdf')) return 'pdf'
  if (lowerName.endsWith('.docx') || type.includes('wordprocessingml')) return 'document'
  if (
    lowerName.endsWith('.xlsx') ||
    lowerName.endsWith('.xls') ||
    lowerName.endsWith('.csv') ||
    type.includes('spreadsheet') ||
    type === 'application/vnd.ms-excel'
  ) return 'spreadsheet'
  if (type.startsWith('text/')) return 'text'
  return 'unsupported'
}

const FilePreviewModal: React.FC<FilePreviewModalProps> = ({ file, onClose, onDownload }) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [objectUrl, setObjectUrl] = useState<string | null>(null)
  const [textContent, setTextContent] = useState<string | null>(null)
  const [sheets, setSheets] = useState<Record<string, string> | null>(null)
  const [activeSheet, setActiveSheet] = useState<string>('')
  const [docHtml, setDocHtml] = useState<string | null>(null)

  const kind = useMemo(() => (file ? getPreviewKind(file.contentType, file.name) : 'unsupported'), [file])

  useEffect(() => {
    if (!file) {
      return
    }

    let currentObjectUrl: string | null = null
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      setObjectUrl(null)
      setTextContent(null)
      setSheets(null)
      setDocHtml(null)

      try {
        const blob = await downloadDriveFile(file.id)
        if (cancelled) return

        if (kind === 'image' || kind === 'pdf') {
          currentObjectUrl = window.URL.createObjectURL(blob)
          setObjectUrl(currentObjectUrl)
        } else if (kind === 'text') {
          setTextContent(await blob.text())
        } else if (kind === 'spreadsheet') {
          const buffer = await blob.arrayBuffer()
          const workbook = XLSX.read(buffer, { type: 'array' })
          const sheetMap: Record<string, string> = {}
          workbook.SheetNames.forEach((sheetName) => {
            sheetMap[sheetName] = XLSX.utils.sheet_to_html(workbook.Sheets[sheetName], { header: '', footer: '' })
          })
          if (!cancelled) {
            setSheets(sheetMap)
            setActiveSheet(workbook.SheetNames[0] || '')
          }
        } else if (kind === 'document') {
          const buffer = await blob.arrayBuffer()
          const result = await mammoth.convertToHtml({ arrayBuffer: buffer })
          if (!cancelled) {
            setDocHtml(result.value)
          }
        }
      } catch {
        if (!cancelled) {
          setError('Não foi possível carregar a pré-visualização deste arquivo.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      cancelled = true
      if (currentObjectUrl) {
        window.URL.revokeObjectURL(currentObjectUrl)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file?.id, kind])

  if (!file) {
    return null
  }

  const textColor = isDark ? '#E6ECFF' : '#1A1A2E'
  const mutedColor = isDark ? '#6B7599' : '#9AA5C0'
  const surfaceColor = isDark ? '#0D1126' : '#FFFFFF'

  const renderBody = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '64px' }}>
          <Spin size="large" />
        </div>
      )
    }

    if (error) {
      return <Empty description={error} />
    }

    switch (kind) {
      case 'image':
        return (
          <div style={{ display: 'flex', justifyContent: 'center', maxHeight: '70vh', overflow: 'auto' }}>
            <img src={objectUrl ?? undefined} alt={file.name} style={{ maxWidth: '100%', maxHeight: '70vh', objectFit: 'contain' }} />
          </div>
        )
      case 'pdf':
        return (
          <iframe
            src={objectUrl ?? undefined}
            title={file.name}
            style={{ width: '100%', height: '70vh', border: 'none', background: '#FFFFFF' }}
          />
        )
      case 'text':
        return (
          <pre
            style={{
              maxHeight: '70vh',
              overflow: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              color: textColor,
              background: surfaceColor,
              padding: '16px',
              borderRadius: '8px',
              fontSize: '13px'
            }}
          >
            {textContent}
          </pre>
        )
      case 'spreadsheet': {
        if (!sheets) return <Empty description="Não foi possível ler a planilha." />
        const sheetNames = Object.keys(sheets)
        return (
          <div>
            {sheetNames.length > 1 && (
              <Tabs
                activeKey={activeSheet}
                onChange={setActiveSheet}
                items={sheetNames.map((name) => ({ key: name, label: name }))}
              />
            )}
            <div
              style={{ maxHeight: '65vh', overflow: 'auto', color: textColor }}
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{ __html: sheets[activeSheet] || '' }}
            />
          </div>
        )
      }
      case 'document':
        return (
          <div
            style={{ maxHeight: '70vh', overflow: 'auto', color: textColor, padding: '8px 4px' }}
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: docHtml || '' }}
          />
        )
      case 'google-native':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📄</div>
            <div style={{ fontSize: '16px', color: textColor, marginBottom: '8px' }}>
              Este é um arquivo nativo do Google
            </div>
            <div style={{ fontSize: '13px', color: mutedColor, marginBottom: '24px' }}>
              Abra no editor nativo do Google Drive para editar e colaborar.
            </div>
            {file.webViewLink && (
              <Button
                type="primary"
                icon={<ArrowSquareOut size={16} />}
                onClick={() => window.open(file.webViewLink, '_blank')}
              >
                Abrir no Google Drive
              </Button>
            )}
          </div>
        )
      default:
        return (
          <Empty description={
            <span style={{ color: mutedColor }}>Pré-visualização não disponível para este tipo de arquivo.</span>
          } />
        )
    }
  }

  return (
    <Modal
      open={!!file}
      onCancel={onClose}
      title={<span style={{ color: textColor }}>{file.name}</span>}
      width={840}
      footer={[
        file.webViewLink && (
          <Button
            key="open-drive"
            icon={<ArrowSquareOut size={16} />}
            onClick={() => window.open(file.webViewLink, '_blank')}
          >
            Abrir no Google Drive
          </Button>
        ),
        <Button key="download" icon={<DownloadSimple size={16} />} onClick={() => onDownload(file)}>
          Baixar
        </Button>,
        <Button key="close" type="primary" onClick={onClose}>
          Fechar
        </Button>
      ]}
    >
      {renderBody()}
    </Modal>
  )
}

export default FilePreviewModal
