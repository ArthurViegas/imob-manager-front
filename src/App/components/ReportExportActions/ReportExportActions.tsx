import React, { useState } from 'react'
import { Button, Dropdown, type MenuProps } from 'antd'
import { DownloadSimple, FilePdf, MicrosoftExcelLogo } from '@phosphor-icons/react'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import type { ReportExportFormat } from '../../../services/reportExportService'

interface ReportExportActionsProps {
  onExport: (format: ReportExportFormat) => Promise<void>
  buttonStyle?: React.CSSProperties
}

const ReportExportActions: React.FC<ReportExportActionsProps> = ({ onExport, buttonStyle }) => {
  const ui = useUiFeedback()
  const [loadingFormat, setLoadingFormat] = useState<ReportExportFormat | null>(null)

  const handleExport = async (format: ReportExportFormat) => {
    setLoadingFormat(format)
    try {
      await onExport(format)
    } catch {
      ui.error('Não foi possível exportar o relatório')
    } finally {
      setLoadingFormat(null)
    }
  }

  const menuItems: MenuProps['items'] = [
    {
      key: 'xlsx',
      icon: <MicrosoftExcelLogo size={18} />,
      label: 'Exportar Excel',
      disabled: loadingFormat !== null,
    },
    {
      key: 'pdf',
      icon: <FilePdf size={18} />,
      label: 'Exportar PDF',
      disabled: loadingFormat !== null,
    },
  ]

  return (
    <Dropdown
      menu={{
        items: menuItems,
        onClick: ({ key }) => void handleExport(key as ReportExportFormat),
      }}
      trigger={['click']}
      placement="bottomRight"
    >
      <Button
        icon={<DownloadSimple size={18} />}
        loading={loadingFormat !== null}
        aria-label="Exportar relatório"
        style={buttonStyle}
      >
        Exportar
      </Button>
    </Dropdown>
  )
}

export default ReportExportActions
