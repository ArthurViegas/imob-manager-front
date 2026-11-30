import React from 'react'
import { ArrowSquareOut } from '@phosphor-icons/react'
import { Button, Card, Empty, Skeleton, Table, Tag, Tooltip, theme } from 'antd'
import ChartTitle from '../SalesDashboard/ChartTitle'
import { getLeadSourceLabel } from '../../../../types/lead'
import type { LeadCampaignDetail, CampaignLeadDetailsPage } from '../../../../types/campaignDashboard'

export interface CampaignLeadDetailsTableProps {
  data: CampaignLeadDetailsPage | null
  loading?: boolean
  onPageChange?: (page: number, pageSize: number) => void
  description?: string
  onOpenInKanban?: (leadId: string) => void
}

const CampaignLeadDetailsTable: React.FC<CampaignLeadDetailsTableProps> = ({
  data,
  loading = false,
  onPageChange,
  description,
  onOpenInKanban,
}) => {
  const { token } = theme.useToken()

  const columns = [
    {
      title: 'Nome',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => <span style={{ color: token.colorText, fontWeight: 500 }}>{name}</span>,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (email?: string) => <span style={{ color: token.colorTextSecondary }}>{email ?? '-'}</span>,
    },
    {
      title: 'Telefone',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      render: (phone?: string) => <span style={{ color: token.colorTextSecondary }}>{phone ?? '-'}</span>,
    },
    {
      title: 'Origem',
      dataIndex: 'source',
      key: 'source',
      render: (_: number, record: LeadCampaignDetail) => {
        const label = getLeadSourceLabel({ source: record.source, sourceRaw: record.sourceRaw })
        return <Tag color="blue">{label}</Tag>
      },
    },
    {
      title: 'Campanha',
      dataIndex: 'campaignName',
      key: 'campaignName',
      render: (value?: string) => <span style={{ color: token.colorTextSecondary }}>{value ?? '-'}</span>,
    },
    {
      title: 'Conjunto de Anúncios',
      dataIndex: 'adSetName',
      key: 'adSetName',
      render: (value?: string) => <span style={{ color: token.colorTextSecondary }}>{value ?? '-'}</span>,
    },
    {
      title: 'Anúncio',
      dataIndex: 'adName',
      key: 'adName',
      render: (value?: string) => <span style={{ color: token.colorTextSecondary }}>{value ?? '-'}</span>,
    },
    {
      title: 'Status',
      key: 'status',
      render: (_: unknown, record: LeadCampaignDetail) => {
        if (record.saleId) return <Tag color="green">Convertido</Tag>
        if (record.isLost) return <Tag color="red">Perdido</Tag>
        return <Tag color="orange">Em andamento</Tag>
      },
    },
    {
      title: 'Ações',
      key: 'actions',
      render: (_: unknown, record: LeadCampaignDetail) => (
        <Tooltip title="Abrir lead no Kanban">
          <Button
            type="text"
            size="small"
            icon={<ArrowSquareOut size={17} />}
            aria-label="Abrir lead no Kanban"
            onClick={() => onOpenInKanban?.(record.id)}
            disabled={!onOpenInKanban}
          />
        </Tooltip>
      ),
    },
    {
      title: 'Etapa',
      dataIndex: 'pipelineStageName',
      key: 'pipelineStageName',
      render: (value?: string) => <span style={{ color: token.colorTextSecondary }}>{value ?? '-'}</span>,
    },
  ]

  return (
    <Card style={{ marginBottom: 16 }}>
      {description && <ChartTitle title="Leads" description={description} />}
      {loading || !data ? (
        <Skeleton active paragraph={{ rows: 5 }} />
      ) : data.items.length === 0 ? (
        <Empty description="Nenhum lead encontrado" />
      ) : (
        <Table
          dataSource={data.items}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={{
            current: data.page,
            pageSize: data.pageSize,
            total: data.total,
            onChange: onPageChange,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
            showTotal: (total) => `Total: ${total}`,
          }}
          size="small"
          scroll={{ x: 1000 }}
        />
      )}
    </Card>
  )
}

export default CampaignLeadDetailsTable
