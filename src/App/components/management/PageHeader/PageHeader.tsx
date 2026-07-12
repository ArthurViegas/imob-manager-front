import React from 'react';
import { Typography, Button, Space } from 'antd';
import { useThemeMode } from '../../../../contexts/ThemeContext';

const { Title, Text } = Typography;

interface PageHeaderProps {
  title?: string;
  description?: string;
  totalRecords?: number;
  actionLabel?: string;
  onActionClick?: () => void;
  extra?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  totalRecords,
  actionLabel,
  onActionClick,
  extra,
}) => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <div
      style={{
        marginBottom: 24,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 16,
        flexWrap: 'wrap',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <Title
          level={2}
          style={{
            margin: 0,
            marginBottom: 4,
            color: isDark ? 'var(--app-base-text)' : 'var(--app-base-text)',
          }}
        >
          {title}
        </Title>
        {description && (
          <Text
            type="secondary"
            style={{
              display: 'block',
              marginBottom: 4,
              color: isDark ? 'rgba(230, 236, 255, 0.65)' : undefined,
            }}
          >
            {description}
          </Text>
        )}
        {totalRecords !== undefined && (
          <Text
            type="secondary"
            style={{
              fontSize: 13,
              color: isDark ? 'rgba(230, 236, 255, 0.5)' : undefined,
            }}
          >
            {totalRecords.toLocaleString()} {totalRecords === 1 ? 'registro' : 'registros'}
          </Text>
        )}
      </div>
      <Space size="middle">
        {extra}
        {actionLabel && onActionClick && (
          <Button type="primary" onClick={onActionClick}>
            {actionLabel}
          </Button>
        )}
      </Space>
    </div>
  );
};

export default PageHeader;
