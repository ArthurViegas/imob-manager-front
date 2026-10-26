import React, { useCallback, useEffect, useState } from 'react'
import { Card, Drawer, Select, Space, Table, Tag, Typography } from 'antd'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import dayjs from 'dayjs'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { getIntegrationLeadLogs } from '../../../services/integrationLeadLogService'
import type { IntegrationLeadLog, IntegrationLeadLogStatus } from '../../../types/integrationLeadLog'

const { Text, Title } = Typography

const statusLabel: Record<IntegrationLeadLogStatus, string> = {
  Processed: 'Processado',
  Failed: 'Falhou',
  ProcessedWithWarning: 'Processado com aviso',
}

const IntegrationLeadLogs: React.FC = () => {
  const ui = useUiFeedback()
  const [items, setItems] = useState<IntegrationLeadLog[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<IntegrationLeadLogStatus | undefined>()
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20 })
  const [selected, setSelected] = useState<IntegrationLeadLog | null>(null)

  const load = useCallback(async (page = pagination.current, pageSize = pagination.pageSize) => {
    setLoading(true)
    try {
      const result = await getIntegrationLeadLogs({ status, page, pageSize })
      setItems(result.items)
      setTotal(result.total)
    } catch {
      ui.error('Não foi possível carregar os logs de integração.')
    } finally {
      setLoading(false)
    }
  }, [pagination.current, pagination.pageSize, status, ui])

  useEffect(() => {
    void load(1, pagination.pageSize)
    setPagination((current) => ({ ...current, current: 1 }))
  }, [status]) // eslint-disable-line react-hooks/exhaustive-deps

  const columns: ColumnsType<IntegrationLeadLog> = [
    {
      title: 'Data',
      dataIndex: 'createdAt',
      render: (value: string) => dayjs(value).format('DD/MM/YYYY HH:mm'),
    },
    { title: 'Origem', dataIndex: 'source', render: (value?: string) => value || '-' },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (value: IntegrationLeadLogStatus) => (
        <Tag color={value === 'Failed' ? 'error' : value === 'ProcessedWithWarning' ? 'warning' : 'success'}>
          {statusLabel[value]}
        </Tag>
      ),
    },
    {
      title: 'Motivo',
      dataIndex: 'errorReason',
      ellipsis: true,
      render: (value?: string) => value || '-',
    },
    {
      title: 'Ações',
      render: (_, record) => <a onClick={() => setSelected(record)}>Ver payload</a>,
    },
  ]

  const handleTableChange = (next: TablePaginationConfig) => {
    const current = next.current || 1
    const pageSize = next.pageSize || 20
    setPagination({ current, pageSize })
    void load(current, pageSize)
  }

  return (
    <>
      <Card>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>Logs de integração</Title>
            <Text type="secondary">Consulte payloads recebidos e falhas de processamento dos leads.</Text>
          </div>
          <Select
            allowClear
            placeholder="Filtrar status"
            value={status}
            onChange={(value) => setStatus(value)}
            options={Object.entries(statusLabel).map(([value, label]) => ({ value, label }))}
            style={{ width: 220 }}
          />
          <Table
            rowKey="id"
            loading={loading}
            columns={columns}
            dataSource={items}
            pagination={{ current: pagination.current, pageSize: pagination.pageSize, total, showSizeChanger: true }}
            onChange={handleTableChange}
            scroll={{ x: 800 }}
          />
        </Space>
      </Card>
      <Drawer
        title="Payload recebido"
        open={!!selected}
        onClose={() => setSelected(null)}
        width={Math.min(720, window.innerWidth - 24)}
      >
        {selected && (
          <Space direction="vertical" style={{ width: '100%' }}>
            <Text strong>Status: {statusLabel[selected.status]}</Text>
            {selected.errorReason && <Text type="danger">{selected.errorReason}</Text>}
            <pre style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {(() => {
                try {
                  return JSON.stringify(JSON.parse(selected.rawPayload), null, 2)
                } catch {
                  return selected.rawPayload
                }
              })()}
            </pre>
          </Space>
        )}
      </Drawer>
    </>
  )
}

export default IntegrationLeadLogs
