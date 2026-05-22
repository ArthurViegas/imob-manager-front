import React, { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Typography,
  Card,
  CardContent,
  ToggleButton,
  ToggleButtonGroup,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
} from '@mui/material'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { getAdminOverview, AdminDashboardOverview } from '../../../services/dashboardService'
import { formatBRL, formatPercent } from '../../common/helpers'
import { RANGE_OPTIONS, resolveRangeDates } from './rangePresets'

const AdminDashboard: React.FC = () => {
  const [overview, setOverview] = useState<AdminDashboardOverview | null>(null)
  const [loading, setLoading] = useState(false)
  const [rangeValue, setRangeValue] = useState(RANGE_OPTIONS[1].value)

  const currentRange = useMemo(() => RANGE_OPTIONS.find((option) => option.value === rangeValue) ?? RANGE_OPTIONS[0], [rangeValue])

  useEffect(() => {
    const fetchOverview = async () => {
      setLoading(true)
      try {
        const { startDate, endDate } = resolveRangeDates(currentRange.days)
        const data = await getAdminOverview({ status: true, startDate, endDate })
        setOverview(data)
      } finally {
        setLoading(false)
      }
    }
    fetchOverview()
  }, [currentRange])

  const handleRangeChange = (_: unknown, value: string | null) => {
    if (value) {
      setRangeValue(value)
    }
  }

  const summary = overview?.summary
  const inventory = overview?.inventory

  const metricCards = [
    { label: 'Total Comissões', value: summary ? formatBRL(summary.totalSaleCommissions ?? 0) : '-' },
    { label: 'Total VGV', value: summary ? formatBRL(summary.totalVgv ?? 0) : '-' },
    { label: 'Comissão Corretores', value: summary ? formatBRL(summary.totalBrokerCommissions ?? 0) : '-' },
    { label: 'Comissão Imobiliária', value: summary ? formatBRL(summary.totalCompanyCommissions ?? 0) : '-' },
    { label: 'Ticket Médio', value: summary?.ticketAverage ? formatBRL(summary.ticketAverage) : '-' },
    { label: 'Clientes Ativos', value: summary?.totalCustomers?.toLocaleString('pt-BR') ?? '-' },
    { label: 'Negócios Concluídos', value: summary?.salesCount?.toLocaleString('pt-BR') ?? '-' },
  ]

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Painel Administrativo
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Visão consolidada da operação — todos os valores em reais (BRL)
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
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' }, mb: 3 }}>
            {metricCards.map((card) => (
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

          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' },
              alignItems: 'stretch',
              mb: 3,
            }}
          >
            <Card>
              <CardContent sx={{ height: '100%' }}>
                <Typography variant="h6" gutterBottom>
                  Comissões por período
                </Typography>
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={summary?.commissionsByMonth ?? []} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis width={80} tickFormatter={(val: number) => (val != null ? formatBRL(val) : '')} tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(value: number) => (value != null ? formatBRL(value) : value)} labelFormatter={(label) => `Período: ${label}`} />
                      <Line type="monotone" dataKey="value" stroke="#1976d2" strokeWidth={2} name="Comissões (R$)" dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Fluxo de Pagamentos
                </Typography>
                <Box sx={{ height: 240 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={summary?.paymentsByMonth ?? []} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis width={80} tickFormatter={(val: number) => (val != null ? formatBRL(val) : '')} tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(value: number) => (value != null ? formatBRL(value) : value)} />
                      <Area type="monotone" dataKey="value" stroke="#43a047" fill="#c8e6c9" name="Pagamentos (R$)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  Pagamentos aos corretores: {summary ? formatBRL(summary.totalBrokerPayments ?? 0) : '-'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Saldo pendente: {summary ? formatBRL(summary.totalBrokerOutstanding ?? 0) : '-'}
                </Typography>
              </CardContent>
            </Card>
          </Box>

          <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '1fr 1.2fr' } }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Taxa de Absorção
                </Typography>
                <Typography variant="h3" color="primary" gutterBottom>
                  {inventory ? formatPercent(inventory.absorptionRate, 1) : '-'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Relação entre unidades vendidas e estoque disponível no período selecionado.
                </Typography>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Estoques com menor disponibilidade
                </Typography>
                <List dense>
                  {inventory?.lowInventoryProperties.length ? (
                    inventory.lowInventoryProperties.map((property) => (
                      <ListItem key={property.propertyId} divider>
                        <ListItemText
                          primary={property.name}
                          secondary={`Disponíveis: ${property.availableUnits} de ${property.totalUnits} unidades`}
                        />
                      </ListItem>
                    ))
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Nenhum empreendimento com baixa disponibilidade neste período.
                    </Typography>
                  )}
                </List>
              </CardContent>
            </Card>
          </Box>
        </>
      )}
    </Box>
  )
}

export default AdminDashboard
