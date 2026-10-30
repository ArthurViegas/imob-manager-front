import React from 'react';
import { Tag } from 'antd';
import { useThemeMode } from '../../../../contexts/ThemeContext';
import { ProfileType } from '../../../../types/auth';

interface RoleBadgeProps {
  role: ProfileType;
  text?: string;
}

const roleConfig: Record<
  ProfileType,
  { label: string; color: string; darkColor: string }
> = {
  [ProfileType.ADMIN]: {
    label: 'GERENTE',
    color: '#1890ff',
    darkColor: '#40a9ff',
  },
  [ProfileType.BROKER]: {
    label: 'CORRETOR',
    color: '#52c41a',
    darkColor: '#73d13d',
  },
  [ProfileType.REGIONAL_MASTER]: {
    label: 'MASTER REGIONAL',
    color: '#722ed1',
    darkColor: '#9254de',
  },
};

const RoleBadge: React.FC<RoleBadgeProps> = ({ role, text }) => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const config = roleConfig[role];

  return (
    <Tag
      style={{
        borderRadius: 12,
        padding: '2px 10px',
        fontSize: 13,
        fontWeight: 600,
        border: 'none',
        backgroundColor: isDark ? `${config.darkColor}20` : `${config.color}15`,
        color: isDark ? config.darkColor : config.color,
      }}
    >
      {text || config.label}
    </Tag>
  );
};

export default RoleBadge;
