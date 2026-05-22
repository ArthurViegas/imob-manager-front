import React, { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  ToggleButtonGroup,
  ToggleButton,
  CircularProgress,
  Chip,
} from '@mui/material'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getBrokerOverview, BrokerDashboardOverview } from '../../../services/dashboardService'
import { formatBRL } from '../../common/helpers'
import { RANGE_OPTIONS, resolveRangeDates } from './rangePresets'

const BrokerDashboard: React.FC = () => {
  const [overview, setOverview] = useState<BrokerDashboardOverview | null>(null)
  const [loading, setLoading] = useState(false)
  const [rangeValue, setRangeValue] = useState(RANGE_OPTIONS[0].value)

  const currentRange = useMemo(() => RANGE_OPTIONS.find((option) => option.value === rangeValue) ?? RANGE_OPTIONS[0], [rangeValue])

  useEffect(() => {
    const fetchOverview = async () => {
      setLoading(true)
      try {
        const { startDate, endDate } = resolveRangeDates(currentRange.days)
        const data = await getBrokerOverview({ status: true, startDate, endDate })
        setOverview(data)
      } finally {
        setLoading(false)
      }
    }
    fetchOverview()
  }, [currentRange])

  const handleRangeChange = (_: unknown, value: string | null) => {
    if (value) setRangeValue(value)
  }

  const summary = overview?.summary
  const cards = [
    { label: 'VGV no período', value: summary ? formatBRL(summary.totalVgv ?? 0) : '-' },
    { label: 'Ticket Médio', value: summary?.ticketAverage ? formatBRL(summary.ticketAverage) : '-' },
    { label: 'Comissões Recebidas', value: summary ? formatBRL(summary.totalBrokerPayments ?? 0) : '-' },
    { label: 'Comissões a Receber', value: summary ? formatBRL(summary.totalBrokerOutstanding ?? 0) : '-' },
    { label: 'Clientes ativos', value: summary?.totalCustomers?.toLocaleString('pt-BR') ?? '-' },
    { label: 'Vendas concluídas', value: summary?.salesCount?.toLocaleString('pt-BR') ?? '-' },
  ]

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Meu Painel Comercial
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Monitore seus resultados e organize as próximas comissões
          </Typography>
        </Box>
        <ToggleButtonGroup exclusive value={rangeValue} onChange={handleRangeChange} size="small" color="primary">
          {RANGE_OPTIONS.map((option) => (
            <ToggleButton key={option.value} value={option.value} sx={{ textTransform: 'none' }}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress size={32} />
        </Box>
      )}

      {!loading && (
        <>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))' }, mb: 3 }}>
            {cards.map((card) => (
              <Card key={card.label}>
                <CardContent>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    {card.label}
                  </Typography>
                  <Typography variant="h5">{card.value}</Typography>
                </CardContent>
              </Card>
            ))}
          </Box>

          <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' } }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Evolução das Comissões
                </Typography>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={summary?.commissionsByMonth ?? []} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis width={80} tickFormatter={(val: number) => (val != null ? formatBRL(val) : '')} tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(value: number) => (value != null ? formatBRL(value) : value)} />
                      <Line type="monotone" dataKey="value" stroke="#ff9800" strokeWidth={2} dot={false} name="Comissões (R$)" />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Situação Financeira
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Chip
                    color="success"
                    label={`Recebido no período: ${summary ? formatBRL(summary.totalBrokerPayments ?? 0) : '-'}`}
                  />
                  <Chip
                    color="warning"
                    label={`Pendente até o momento: ${summary ? formatBRL(summary.totalBrokerOutstanding ?? 0) : '-'}`}
                  />
                </Box>
              </CardContent>
            </Card>
          </Box>
        </>
      )}
    </Box>
  )
}

export default BrokerDashboard