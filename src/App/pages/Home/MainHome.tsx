import React from 'react'
import BrokerDashboardV1 from '../Dashboard/BrokerDashboardV1'
import ManagementDashboard from '../Dashboard/ManagementDashboard'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'

const MainHome: React.FC = () => {
    const { user } = useAuth()

    if (!user) {
        // fallback simples enquanto não há usuário
        return <ManagementDashboard />
    }

    return user.profileType === ProfileType.BROKER ? <BrokerDashboardV1 /> : <ManagementDashboard />
}

export default MainHome