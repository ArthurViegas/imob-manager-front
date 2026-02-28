import React, { useEffect, useState } from 'react'
import { Box, Typography, Card, CardContent, Grid } from '@mui/material'
import { getDashboardSummary, DashboardSummary } from '../../../services/dashboardService'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatBRL } from '../../common/helpers'

const AdminDashboard: React.FC = () => {
    const [summary, setSummary] = useState<DashboardSummary | null>(null)
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const fetchSummary = async () => {
            setLoading(true)
            try {
                const data = await getDashboardSummary({ status: true })
                console.log(data)
                setSummary(data)
            } finally {
                setLoading(false)
            }
        }
        fetchSummary()
    }, [])

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom>
                Dashboard
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid component="div" columns={12}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle2">Total Comissões</Typography>
                            <Typography variant="h5">{summary?.totalSaleCommissions != null ? formatBRL(summary.totalSaleCommissions) : '-'}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid component="div" columns={12}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle2">Total VGV</Typography>
                            <Typography variant="h5">{summary?.totalVgv != null ? formatBRL(summary.totalVgv) : '-'}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid component="div" columns={12}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle2">Total Comissão Corretores</Typography>
                            <Typography variant="h5">{summary?.totalBrokerCommissions != null ? formatBRL(summary.totalBrokerCommissions) : '-'}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid component="div" columns={12}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle2">Total Comissão Imobiliara</Typography>
                            <Typography variant="h5">{summary?.totalCompanyCommissions != null ? formatBRL(summary.totalCompanyCommissions) : '-'}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid component="div" columns={12}>
                    <Card>
                        <CardContent>
                            <Typography variant="subtitle2">Total Clientes</Typography>
                            <Typography variant="h5">{summary?.totalCustomers ?? '-'}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
            <Typography variant="h6" gutterBottom>
                Comissões por Mês
            </Typography>
            <Box sx={{ height: 350, overflow: 'visible' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={summary?.commissionsByMonth ?? []}
                        margin={{ top: 8, right: 30, left: 0, bottom: 8 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis
                            width={110}
                            tickFormatter={(val: number) =>
                                val != null ? formatBRL(val) : ''
                            }
                            tickMargin={8}
                        />
                        <Tooltip
                            formatter={(value: number) =>
                                value != null ? formatBRL(value) : value
                            }
                        />
                        <Line type="monotone" dataKey="value" stroke="#1976d2" strokeWidth={2} name="Comissões (R$)" />
                    </LineChart>
                </ResponsiveContainer>
            </Box>
        </Box>
    )
}

export default AdminDashboard