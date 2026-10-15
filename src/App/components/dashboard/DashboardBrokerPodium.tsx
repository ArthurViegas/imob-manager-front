import React from 'react'
import { Avatar, theme } from 'antd'
import { Crown, Medal, User } from '@phosphor-icons/react'
import { formatBRL, formatPercent } from '../../common/helpers'
import type { BrokerRanking } from '../../../services/dashboardService'

export interface DashboardBrokerPodiumProps {
  brokers: BrokerRanking[]
  loading?: boolean
}

// Top Brokers with podium styling.
// Top 3 brokers get special podium treatment (gold, silver, bronze).
// Remaining brokers are listed below in a compact format.
// Displays: Avatar, Broker Name, Sales, VGV, Conversion.
// Theme-aware with dark/light mode support.
const DashboardBrokerPodium: React.FC<DashboardBrokerPodiumProps> = ({ brokers, loading = false }) => {
  const { token } = theme.useToken()

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: 10,
              borderRadius: 8,
              background: token.colorFillTertiary,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: token.colorFill,
              }}
            />
            <div style={{ flex: 1 }}>
              <div
                style={{
                  width: '50%',
                  height: 12,
                  borderRadius: 4,
                  background: token.colorFill,
                  marginBottom: 4,
                }}
              />
              <div style={{ display: 'flex', gap: 12 }}>
                <div
                  style={{
                    width: '20%',
                    height: 10,
                    borderRadius: 4,
                    background: token.colorFill,
                  }}
                />
                <div
                  style={{
                    width: '25%',
                    height: 10,
                    borderRadius: 4,
                    background: token.colorFill,
                  }}
                />
                <div
                  style={{
                    width: '20%',
                    height: 10,
                    borderRadius: 4,
                    background: token.colorFill,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (!brokers || brokers.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 120,
          color: token.colorTextSecondary,
          fontSize: 13,
        }}
      >
        Nenhum ranking disponível
      </div>
    )
  }

  const top3 = brokers.slice(0, 3)
  const remaining = brokers.slice(3)

  const podiumColors = ['#FFD700', '#C0C0C0', '#CD7F32'] // Gold, Silver, Bronze
  const podiumIcons = [<Crown size={24} weight="fill" />, <Medal size={24} weight="fill" />, <Medal size={24} weight="fill" />]

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        maxHeight: brokers.length > 4 ? 300 : undefined,
        overflowY: brokers.length > 4 ? 'auto' : 'visible',
        overflowX: 'hidden',
        paddingRight: brokers.length > 4 ? 4 : 0,
      }}
    >
      {/* Podium - Top 3 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {top3.map((broker, index) => {
          const color = podiumColors[index]
          const icon = podiumIcons[index]
          const isGold = index === 0

          return (
            <div
              key={broker.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: isGold ? 14 : 12,
                borderRadius: 12,
                background: isGold
                  ? `linear-gradient(135deg, ${color}22 0%, ${color}0A 100%)`
                  : `${color}12`,
                border: isGold ? `2px solid ${color}55` : `1px solid ${color}33`,
                boxShadow: isGold ? `0 4px 16px ${color}25` : 'none',
                position: 'relative',
                transition: 'all 0.2s ease',
                cursor: 'default',
              }}
            >
              {/* Position Badge */}
              <div
                style={{
                  width: isGold ? 32 : 28,
                  height: isGold ? 32 : 28,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: color,
                  color: '#fff',
                  fontSize: isGold ? 14 : 12,
                  fontWeight: 700,
                  flexShrink: 0,
                  boxShadow: `0 2px 8px ${color}40`,
                }}
              >
                {index + 1}
              </div>

              <Avatar
                size={isGold ? 44 : 36}
                icon={<User size={isGold ? 22 : 18} />}
                style={{
                  background: color,
                  border: `2px solid ${color}`,
                  flexShrink: 0,
                  boxShadow: `0 2px 8px ${color}30`,
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: isGold ? 15 : 13,
                    fontWeight: 700,
                    color: token.colorText,
                    marginBottom: 4,
                    letterSpacing: isGold ? '0.01em' : 'normal',
                  }}
                >
                  {broker.name}
                </div>
                <div style={{ display: 'flex', gap: 16, fontSize: 11, color: token.colorTextSecondary }}>
                  <span>
                    <strong style={{ color: token.colorText }}>{broker.saleCount}</strong> vendas
                  </span>
                  <span>
                    <strong style={{ color: token.colorText }}>{formatBRL(broker.vgv)}</strong> VGV
                  </span>
                  <span>
                    <strong style={{ color: token.colorText }}>{formatPercent(broker.conversionRate, 1)}</strong> conversão
                  </span>
                </div>
              </div>

              {/* Medal Icon */}
              <div
                style={{
                  color,
                  fontSize: isGold ? 24 : 20,
                  opacity: 0.8,
                }}
              >
                {icon}
              </div>
            </div>
          )
        })}
      </div>

      {/* Remaining Brokers */}
      {remaining.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {remaining.map((broker, index) => (
            <div
              key={broker.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: 10,
                borderRadius: 8,
                background: token.colorFillTertiary,
                border: `1px solid ${token.colorBorderSecondary}`,
                transition: 'all 0.2s ease',
                cursor: 'default',
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: token.colorFill,
                  color: token.colorTextSecondary,
                  fontSize: 11,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                {index + 4}
              </div>
              <Avatar size={30} icon={<User size={16} />} style={{ flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: token.colorText,
                    marginBottom: 2,
                  }}
                >
                  {broker.name}
                </div>
                <div style={{ display: 'flex', gap: 12, fontSize: 10, color: token.colorTextSecondary }}>
                  <span>
                    <strong style={{ color: token.colorText }}>{broker.saleCount}</strong> vendas
                  </span>
                  <span>
                    <strong style={{ color: token.colorText }}>{formatBRL(broker.vgv)}</strong> VGV
                  </span>
                  <span>
                    <strong style={{ color: token.colorText }}>{formatPercent(broker.conversionRate, 1)}</strong> conversão
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default DashboardBrokerPodium
