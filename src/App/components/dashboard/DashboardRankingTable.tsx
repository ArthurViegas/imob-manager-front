import React from 'react'
import { Table } from 'antd'
import type { ColumnsType } from 'antd/es/table'

export interface DashboardRankingTableProps<T> {
  data: T[]
  columns: ColumnsType<T>
  rowKey: string | ((record: T) => string)
  pageSize?: number
}

// Generic ranking table. Knows nothing about Brokers specifically.
// Reusable for Companies, Builders, Properties, Top Sales, etc. —
// only `data` and `columns` change per usage.
function DashboardRankingTable<T extends object>({
  data,
  columns,
  rowKey,
  pageSize = 5,
}: DashboardRankingTableProps<T>) {
  return (
    <Table<T>
      dataSource={data}
      columns={columns}
      rowKey={rowKey}
      size="small"
      pagination={data.length > pageSize ? { pageSize } : false}
    />
  )
}

export default DashboardRankingTable
