import React from 'react';
import { Empty, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useThemeMode } from '../../../../contexts/ThemeContext';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onActionClick?: () => void;
  illustration?: React.ReactNode;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Nenhum registro encontrado',
  description,
  actionLabel,
  onActionClick,
  illustration,
}) => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <div
      style={{
        padding: '48px 24px',
        textAlign: 'center',
        color: isDark ? 'var(--app-base-text)' : undefined,
      }}
    >
      <Empty
        image={illustration || Empty.PRESENTED_IMAGE_SIMPLE}
        imageStyle={{
          marginBottom: 16,
        }}
        description={
          <div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 500,
                marginBottom: 8,
                color: isDark ? 'var(--app-base-text)' : undefined,
              }}
            >
              {title}
            </div>
            {description && (
              <div
                style={{
                  fontSize: 14,
                  color: isDark ? 'rgba(230, 236, 255, 0.65)' : undefined,
                }}
              >
                {description}
              </div>
            )}
          </div>
        }
      >
        {actionLabel && onActionClick && (
          <Button type="primary" icon={<PlusOutlined />} onClick={onActionClick}>
            {actionLabel}
          </Button>
        )}
      </Empty>
    </div>
  );
};

export default EmptyState;
