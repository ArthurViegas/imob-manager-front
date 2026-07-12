import React from 'react';
import { Tag } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, StopOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useThemeMode } from '../../../../contexts/ThemeContext';

export type StatusType = 'active' | 'inactive' | 'blocked' | 'pending';

interface StatusBadgeProps {
  status: StatusType;
  text?: string;
}

const statusConfig: Record<
  StatusType,
  { label: string; icon: React.ReactNode; color: string; darkColor: string }
> = {
  active: {
    label: 'Ativo',
    icon: <CheckCircleOutlined />,
    color: '#52c41a',
    darkColor: '#73d13d',
  },
  inactive: {
    label: 'Inativo',
    icon: <CloseCircleOutlined />,
    color: '#d9d9d9',
    darkColor: '#8c8c8c',
  },
  blocked: {
    label: 'Bloqueado',
    icon: <StopOutlined />,
    color: '#ff4d4f',
    darkColor: '#ff7875',
  },
  pending: {
    label: 'Pendente',
    icon: <ClockCircleOutlined />,
    color: '#faad14',
    darkColor: '#ffc53d',
  },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, text }) => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const config = statusConfig[status];

  return (
    <Tag
      icon={config.icon}
      style={{
        borderRadius: 12,
        padding: '2px 10px',
        fontSize: 13,
        fontWeight: 500,
        border: 'none',
        backgroundColor: isDark ? `${config.darkColor}20` : `${config.color}15`,
        color: isDark ? config.darkColor : config.color,
      }}
    >
      {text || config.label}
    </Tag>
  );
};

export default StatusBadge;
