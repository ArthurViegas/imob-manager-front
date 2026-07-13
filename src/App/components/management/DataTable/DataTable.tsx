import React from 'react';
import { Table, Card, TableProps } from 'antd';
import { useThemeMode } from '../../../../contexts/ThemeContext';
import './DataTable.css';

const customPaginationLocale = {
  items_per_page: '',
  jump_to_page: '',
  page: '',
};

interface DataTableProps<T> extends Omit<TableProps<T>, 'pagination'> {
  pagination?: false | TableProps<T>['pagination'];
  showTotal?: boolean;
}

function DataTable<T extends object = any>({
  pagination,
  showTotal = true,
  ...tableProps
}: DataTableProps<T>) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const cardStyle: React.CSSProperties = {
    borderRadius: 8,
    border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #e0e0e0',
    backgroundColor: isDark ? 'var(--app-surface)' : '#ffffff',
    boxShadow: isDark
      ? '0 2px 8px rgba(0, 0, 0, 0.3)'
      : '0 2px 8px rgba(0, 0, 0, 0.06)',
    overflow: 'hidden',
  };

  const paginationConfig = pagination === false ? false : {
    ...(pagination || {}),
    showTotal: showTotal ? (total: number, range: [number, number]) =>
      `${range[0]}–${range[1]} de ${total.toLocaleString()}`
    : undefined,
    align: 'center' as const,
    position: ['bottomCenter'] as ['bottomCenter'],
    locale: customPaginationLocale,
  };

  return (
    <Card style={cardStyle} bodyStyle={{ padding: 0 }}>
      <Table<T>
        {...tableProps}
        pagination={paginationConfig}
        size="middle"
        rowClassName={(record, index) =>
          index % 2 === 0
            ? isDark
              ? 'data-table-row-dark-even'
              : 'data-table-row-light-even'
            : isDark
              ? 'data-table-row-dark-odd'
              : 'data-table-row-light-odd'
        }
      />
    </Card>
  );
}

export default DataTable;
