import React from 'react';
import { Input, Select, Button, Space, Card } from 'antd';
import { SearchOutlined, ReloadOutlined, ClearOutlined } from '@ant-design/icons';
import { useThemeMode } from '../../../../contexts/ThemeContext';

const { Option } = Select;

interface ListToolbarProps {
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  statusFilter?: string;
  statusOptions?: Array<{ label: string; value: string }>;
  onStatusChange?: (value: string) => void;
  roleFilter?: string;
  roleOptions?: Array<{ label: string; value: string }>;
  onRoleChange?: (value: string) => void;
  sortValue?: string;
  sortOptions?: Array<{ label: string; value: string }>;
  onSortChange?: (value: string) => void;
  onRefresh?: () => void;
  onClearFilters?: () => void;
  extra?: React.ReactNode;
}

const ListToolbar: React.FC<ListToolbarProps> = ({
  searchPlaceholder = 'Buscar...',
  searchValue,
  onSearchChange,
  statusFilter,
  statusOptions,
  onStatusChange,
  roleFilter,
  roleOptions,
  onRoleChange,
  sortValue,
  sortOptions,
  onSortChange,
  onRefresh,
  onClearFilters,
  extra,
}) => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const cardStyle: React.CSSProperties = {
    marginBottom: 16,
    borderRadius: 8,
    border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #e0e0e0',
    backgroundColor: isDark ? 'var(--app-surface)' : '#ffffff',
    boxShadow: isDark
      ? '0 2px 8px rgba(0, 0, 0, 0.3)'
      : '0 2px 8px rgba(0, 0, 0, 0.06)',
  };

  const inputStyle: React.CSSProperties = {
    borderRadius: 6,
  };

  return (
    <Card style={cardStyle} bodyStyle={{ padding: 16 }}>
      <Space size="middle" wrap style={{ width: '100%' }}>
        <Input
          placeholder={searchPlaceholder}
          prefix={<SearchOutlined style={{ color: isDark ? 'rgba(255,255,255,0.45)' : '#bfbfbf' }} />}
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
          allowClear
          style={{ width: 240, ...inputStyle }}
        />
        {statusOptions && statusOptions.length > 0 && (
          <Select
            placeholder="Status"
            value={statusFilter || undefined}
            onChange={onStatusChange}
            allowClear
            style={{ width: 140, ...inputStyle }}
          >
            {statusOptions.map((opt) => (
              <Option key={opt.value} value={opt.value}>
                {opt.label}
              </Option>
            ))}
          </Select>
        )}
        {roleOptions && roleOptions.length > 0 && (
          <Select
            placeholder="Perfil"
            value={roleFilter || undefined}
            onChange={onRoleChange}
            allowClear
            style={{ width: 140, ...inputStyle }}
          >
            {roleOptions.map((opt) => (
              <Option key={opt.value} value={opt.value}>
                {opt.label}
              </Option>
            ))}
          </Select>
        )}
        {sortOptions && sortOptions.length > 0 && (
          <Select
            placeholder="Ordenar"
            value={sortValue || undefined}
            onChange={onSortChange}
            allowClear
            style={{ width: 140, ...inputStyle }}
          >
            {sortOptions.map((opt) => (
              <Option key={opt.value} value={opt.value}>
                {opt.label}
              </Option>
            ))}
          </Select>
        )}
        {extra}
        <Space size="small">
          {onRefresh && (
            <Button icon={<ReloadOutlined />} onClick={onRefresh}>
              Atualizar
            </Button>
          )}
          {onClearFilters && (
            <Button icon={<ClearOutlined />} onClick={onClearFilters}>
              Limpar
            </Button>
          )}
        </Space>
      </Space>
    </Card>
  );
};

export default ListToolbar;
