import React from 'react'
import BrokerDashboard from '../../components/dashboards/BrokerDashboard'
import ManagementDashboard from '../Dashboard/ManagementDashboard'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'

const MainHome: React.FC = () => {
    const { user } = useAuth()

    if (!user) {
        // fallback simples enquanto não há usuário
        return <ManagementDashboard />
    }

    return user.profileType === ProfileType.BROKER ? <BrokerDashboard /> : <ManagementDashboard />
}

export default MainHome