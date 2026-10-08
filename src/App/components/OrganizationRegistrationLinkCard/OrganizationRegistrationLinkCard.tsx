import { useState } from 'react'
import { Button } from 'antd'
import { LinkOutlined } from '@ant-design/icons'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { generateOrganizationRegistrationLink } from '../../../services/userService'

const OrganizationRegistrationLinkCard = () => {
  const ui = useUiFeedback()
  const [loading, setLoading] = useState(false)

  const handleGenerateAndCopy = async () => {
    setLoading(true)
    try {
      const link = await generateOrganizationRegistrationLink()
      await navigator.clipboard.writeText(link.url)
      ui.success('Link compartilhado copiado com sucesso.')
    } catch (error) {
      ui.error(error instanceof Error ? error.message : 'Não foi possível copiar o link compartilhado.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button type="link" icon={<LinkOutlined />} onClick={() => void handleGenerateAndCopy()} loading={loading}>
      Gerar link compartilhado
    </Button>
  )
}

export default OrganizationRegistrationLinkCard
