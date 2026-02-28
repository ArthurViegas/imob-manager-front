import React, { useEffect, useState } from 'react'
import { Box, Typography, Card, CardContent } from '@mui/material'
import { Grid } from '@mui/material'
import { getDashboardSummary, DashboardSummary } from '../../../services/dashboardService'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { formatBRL } from '../../common/helpers'
import AdminDashboard from '../../components/dashboards/AdminDashboard'
import BrokerDashboard from '../../components/dashboards/BrokerDashboard'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'

const MainHome: React.FC = () => {
    const [summary, setSummary] = useState<DashboardSummary | null>(null)
    const [loading, setLoading] = useState(false)
    const { user } = useAuth()

    useEffect(() => {
        const fetchSummary = async () => {
            setLoading(true)
            try {
                const data = await getDashboardSummary({
                    status: true
                })
                setSummary(data)
            } finally {
                setLoading(false)
            }
        }
        fetchSummary()
    }, [])

    if (!user) {
        // fallback simples enquanto não há usuário
        return <AdminDashboard />
    }

    return user.profileType === ProfileType.BROKER ? <BrokerDashboard /> : <AdminDashboard />
}

export default MainHome