import React, { useEffect, useState } from 'react'
import { Button, Card, Spin, Space, Divider, Empty, Table, Tag, Alert, Modal } from 'antd'
import { Copy, Warning } from '@phosphor-icons/react'
import { useAuth } from '../../../contexts/AuthContext'
import { integrationService } from '../../../services/integrationService'
import { IntegrationTokenInfo } from '../../../types/integration'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { getWebhookUrl } from '../../../config/apiConfig'

const Integration: React.FC = () => {
  const ui = useUiFeedback()
  const { token } = useAuth()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'

  const [tokenInfo, setTokenInfo] = useState<IntegrationTokenInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [generatingToken, setGeneratingToken] = useState(false)
  const [displayedToken, setDisplayedToken] = useState<string | null>(null)
  const [tokenModalOpen, setTokenModalOpen] = useState(false)
  const [copiedToken, setCopiedToken] = useState(false)

  const webhookUrl = getWebhookUrl()

  const fetchTokenInfo = async () => {
    setLoading(true)
    try {
      const info = await integrationService.getTokenInfo()
      setTokenInfo(info)
    } catch (_e) {
      ui.error('Erro ao carregar informações do token')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTokenInfo()
  }, [token])

  const handleGenerateToken = async () => {
    ui.confirm({
      title: 'Gerar novo token de integração?',
      content: (
        <div>
          <Alert
            message="Aviso importante"
            description="Gerar um novo token invalidará o token anterior. Qualquer integração usando o token antigo deixará de funcionar."
            type="warning"
            style={{ marginBottom: 16 }}
          />
          <p>Tem certeza que deseja continuar?</p>
        </div>
      ),
      okText: 'Gerar novo token',
      cancelText: 'Cancelar',
      onOk: async () => {
        setGeneratingToken(true)
        try {
          const response = await integrationService.generateToken()
          setDisplayedToken(response.token)
          setTokenModalOpen(true)
          // Reload info from backend to get correct admin name/email
          await fetchTokenInfo()
          ui.success('Token gerado com sucesso! Copie-o na modal.')
        } catch (_e) {
          ui.error('Erro ao gerar token')
        } finally {
          setGeneratingToken(false)
        }
      },
    })
  }

  const copyToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text)
      } else {
        // Fallback para navegadores antigos
        const textarea = document.createElement('textarea')
        textarea.value = text
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopiedToken(true)
      ui.success('Token copiado para a área de transferência!')
      setTimeout(() => setCopiedToken(false), 2000)
    } catch (_e) {
      ui.error('Erro ao copiar token')
    }
  }

  const handleCloseTokenModal = () => {
    setTokenModalOpen(false)
    setDisplayedToken(null)
  }

  const webhookFields = [
    {
      key: 'name',
      name: 'name',
      type: 'string',
      required: true,
      description: 'Nome do lead',
    },
    {
      key: 'email',
      name: 'email',
      type: 'string',
      required: true,
      description: 'E-mail do lead',
    },
    {
      key: 'phoneNumber',
      name: 'phoneNumber',
      type: 'string',
      required: true,
      description: 'Número de telefone do lead',
    },
    {
      key: 'source',
      name: 'source',
      type: 'string',
      required: false,
      description: 'Fonte do lead (ex: Facebook, Google, etc)',
    },
    {
      key: 'externalLeadId',
      name: 'externalLeadId',
      type: 'string',
      required: false,
      description: 'ID externo do lead na plataforma de origem',
    },
    {
      key: 'campaignId',
      name: 'campaignId',
      type: 'string',
      required: false,
      description: 'ID da campanha',
    },
    {
      key: 'campaignName',
      name: 'campaignName',
      type: 'string',
      required: false,
      description: 'Nome da campanha',
    },
    {
      key: 'adSetId',
      name: 'adSetId',
      type: 'string',
      required: false,
      description: 'ID do conjunto de anúncios',
    },
    {
      key: 'adSetName',
      name: 'adSetName',
      type: 'string',
      required: false,
      description: 'Nome do conjunto de anúncios',
    },
    {
      key: 'adId',
      name: 'adId',
      type: 'string',
      required: false,
      description: 'ID do anúncio',
    },
    {
      key: 'adName',
      name: 'adName',
      type: 'string',
      required: false,
      description: 'Nome do anúncio',
    },
    {
      key: 'formId',
      name: 'formId',
      type: 'string',
      required: false,
      description: 'ID do formulário',
    },
    {
      key: 'externalCreatedAt',
      name: 'externalCreatedAt',
      type: 'string (ISO 8601)',
      required: false,
      description: 'Data de criação do lead na plataforma de origem',
    },
    {
      key: 'rouletteIdentifier',
      name: 'rouletteIdentifier',
      type: 'string',
      required: false,
      description: 'Identificador da roleta para distribuição de leads',
    },
  ]

  const columns = [
    {
      title: 'Campo',
      dataIndex: 'name',
      key: 'name',
      width: '20%',
      render: (text: string) => <code>{text}</code>,
    },
    {
      title: 'Tipo',
      dataIndex: 'type',
      key: 'type',
      width: '15%',
      render: (text: string) => <code>{text}</code>,
    },
    {
      title: 'Obrigatório',
      dataIndex: 'required',
      key: 'required',
      width: '15%',
      render: (required: boolean) => (
        <Tag color={required ? 'red' : 'green'}>
          {required ? 'Sim' : 'Não'}
        </Tag>
      ),
    },
    {
      title: 'Descrição',
      dataIndex: 'description',
      key: 'description',
      width: '50%',
    },
  ]

  return (
    <div style={{ padding: '24px' }}>
      <Spin spinning={loading}>
        {/* Token Generation Section */}
        <Card
          title="Token de Integração"
          style={{ marginBottom: '24px' }}
          extra={
            <Button
              type="primary"
              onClick={handleGenerateToken}
              loading={generatingToken}
              disabled={generatingToken}
            >
              Gerar novo token
            </Button>
          }
        >
          {tokenInfo ? (
            <div>
              <Divider />
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <strong>Versão atual:</strong> {tokenInfo.version}
                </div>
                <div>
                  <strong>Gerado em:</strong>{' '}
                  {new Date(tokenInfo.generatedAt).toLocaleString('pt-BR')}
                </div>
                <div>
                  <strong>Gerado por:</strong> {tokenInfo.generatedByUserName} (
                  {tokenInfo.generatedByUserEmail})
                </div>
              </Space>
            </div>
          ) : (
            <Empty
              description="Nenhum token configurado"
              style={{ marginTop: '24px' }}
            />
          )}
        </Card>

        {/* Webhook Documentation Section */}
        <Card title="Documentação do Webhook" style={{ marginBottom: '24px' }}>
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            {/* Endpoint */}
            <div>
              <h3>Endpoint</h3>
              <div
                style={{
                  backgroundColor: isDark ? '#1f1f1f' : '#f5f5f5',
                  padding: '12px',
                  borderRadius: '4px',
                  fontFamily: 'monospace',
                  border: `1px solid ${isDark ? '#434343' : '#d9d9d9'}`,
                }}
              >
                <div>
                  <strong>POST</strong> {webhookUrl}
                </div>
              </div>
            </div>

            {/* Authentication */}
            <div>
              <h3>Autenticação</h3>
              <p>
                Inclua o token no header <code>Authorization</code> com o prefixo
                <code> Bearer</code>:
              </p>
              <div
                style={{
                  backgroundColor: isDark ? '#1f1f1f' : '#f5f5f5',
                  padding: '12px',
                  borderRadius: '4px',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  border: `1px solid ${isDark ? '#434343' : '#d9d9d9'}`,
                }}
              >
                Authorization: Bearer {'<seu_token_aqui>'}
              </div>
            </div>

            {/* Request Body */}
            <div>
              <h3>Corpo da Requisição</h3>
              <p>Envie um JSON com os dados do lead:</p>
              <div
                style={{
                  backgroundColor: isDark ? '#1f1f1f' : '#f5f5f5',
                  padding: '12px',
                  borderRadius: '4px',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  overflow: 'auto',
                  border: `1px solid ${isDark ? '#434343' : '#d9d9d9'}`,
                }}
              >
                <pre style={{ margin: 0 }}>
                  {JSON.stringify(
                    {
                      name: 'João Silva',
                      email: 'joao@example.com',
                      phoneNumber: '11999999999',
                      source: 'Facebook',
                      campaignId: 'camp_123',
                      campaignName: 'Campanha de Verão',
                      externalLeadId: 'lead_456',
                    },
                    null,
                    2
                  )}
                </pre>
              </div>
            </div>

            {/* Fields Table */}
            <div>
              <h3>Campos disponíveis</h3>
              <Table
                columns={columns}
                dataSource={webhookFields}
                pagination={false}
                size="small"
              />
            </div>

            {/* Response */}
            <div>
              <h3>Resposta</h3>
              <p>
                <strong>Sucesso (200):</strong> O lead foi criado com sucesso
              </p>
              <p>
                <strong>Erro (400):</strong> Dados inválidos ou incompletos
              </p>
              <p>
                <strong>Erro (401):</strong> Token inválido ou expirado
              </p>
              <p>
                <strong>Erro (403):</strong> Token revogado (versão desatualizada)
              </p>
            </div>

            {/* Important Notes */}
            <Alert
              message="Informações importantes"
              description={
                <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                  <li>O token não expira</li>
                  <li>
                    Gerar um novo token invalida imediatamente o token anterior
                  </li>
                  <li>
                    Se receber um erro 403, gere um novo token e atualize sua
                    integração
                  </li>
                  <li>Todos os campos opcionais podem ser omitidos</li>
                </ul>
              }
              type="info"
              showIcon
              icon={<Warning />}
            />
          </Space>
        </Card>

        {/* Make Example Section */}
        <Card title="Exemplo de configuração no Make" style={{ marginBottom: '24px' }}>
          <p>
            No módulo HTTP do Make, configure o corpo da requisição (Request content)
            mapeando os campos da sua fonte de leads conforme o exemplo abaixo.
            Substitua os valores em azul pelas variáveis reais do seu cenário.
          </p>
          <div
            style={{
              backgroundColor: isDark ? '#1f1f1f' : '#f5f5f5',
              padding: '12px',
              borderRadius: '4px',
              fontFamily: 'monospace',
              fontSize: '12px',
              overflow: 'auto',
              border: `1px solid ${isDark ? '#434343' : '#d9d9d9'}`,
            }}
          >
            <pre style={{ margin: 0 }}>
              {JSON.stringify(
                {
                  name: '2. Field data: Full name',
                  email: '2. Field data: Email',
                  phoneNumber: '2. Field data: Phone number',
                  externalLeadId: '2. Lead ID',
                  source: '2. Platform',
                  adSetId: '2. Ad set ID',
                  adSetName: '2. Adset name',
                  campaignId: '2. Campaign ID',
                  campaignName: '2. Campaign name',
                  adId: '2. Ad ID',
                  adName: '2. Ad name',
                  formId: '2. Form ID',
                },
                null,
                2
              )}
            </pre>
          </div>
        </Card>
      </Spin>

      <Modal
        open={tokenModalOpen}
        onCancel={handleCloseTokenModal}
        onOk={handleCloseTokenModal}
        title="Token de integração gerado"
        cancelButtonProps={{ style: { display: 'none' } }}
        okText="Fechar"
        closable
        maskClosable={false}
        afterClose={() => setDisplayedToken(null)}
      >
        <Alert
          message="Copie o token agora"
          description="Este é o único momento em que o token é exibido. Após fechar esta janela, não será possível visualizá-lo novamente."
          type="warning"
          style={{ marginBottom: 16 }}
        />
        <div
          style={{
            backgroundColor: isDark ? '#1f1f1f' : '#f5f5f5',
            padding: '12px',
            borderRadius: '4px',
            fontFamily: 'monospace',
            fontSize: '12px',
            wordBreak: 'break-all',
            marginBottom: '12px',
            border: `1px solid ${isDark ? '#434343' : '#d9d9d9'}`,
          }}
        >
          {displayedToken}
        </div>
        <Button
          icon={<Copy size={16} />}
          onClick={() => displayedToken && copyToClipboard(displayedToken)}
          block
        >
          {copiedToken ? 'Copiado!' : 'Copiar token'}
        </Button>
      </Modal>
    </div>
  )
}

export default Integration
