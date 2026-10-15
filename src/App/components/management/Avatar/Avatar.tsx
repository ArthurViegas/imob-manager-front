import React, { useEffect, useState } from 'react';
import { Avatar as AntAvatar } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { useThemeMode } from '../../../../contexts/ThemeContext';

interface AvatarProps {
  name?: string;
  photoUrl?: string;
  size?: number;
  style?: React.CSSProperties;
}

const Avatar: React.FC<AvatarProps> = ({ name, photoUrl, size = 40, style }) => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [photoUrl]);

  const getInitials = (fullName?: string): string => {
    if (!fullName) return '';
    const parts = fullName.trim().split(' ');
    if (parts.length === 1) {
      return parts[0].charAt(0).toUpperCase();
    }
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const initials = getInitials(name);

  if (photoUrl && !imageFailed) {
    return (
      <AntAvatar
        src={photoUrl}
        onError={() => {
          setImageFailed(true);
          return false;
        }}
        size={size}
        style={{
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#f0f0f0',
          ...style,
        }}
      />
    );
  }

  if (initials) {
    return (
      <AntAvatar
        size={size}
        style={{
          backgroundColor: isDark ? 'rgba(255, 122, 24, 0.2)' : 'rgba(255, 122, 24, 0.1)',
          color: isDark ? '#FF7A18' : '#E86B0A',
          fontWeight: 600,
          fontSize: size * 0.4,
          ...style,
        }}
      >
        {initials}
      </AntAvatar>
    );
  }

  return (
    <AntAvatar
      icon={<UserOutlined />}
      size={size}
      style={{
        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : '#f0f0f0',
        color: isDark ? 'rgba(255, 255, 255, 0.45)' : '#bfbfbf',
        ...style,
      }}
    />
  );
};

export default Avatar;
