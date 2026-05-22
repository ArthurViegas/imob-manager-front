import React from 'react'
import AdminDashboard from '../../components/dashboards/AdminDashboard'
import BrokerDashboard from '../../components/dashboards/BrokerDashboard'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'

const MainHome: React.FC = () => {
    const { user } = useAuth()

    if (!user) {
        // fallback simples enquanto não há usuário
        return <AdminDashboard />
    }

    return user.profileType === ProfileType.BROKER ? <BrokerDashboard /> : <AdminDashboard />
}

export default MainHome