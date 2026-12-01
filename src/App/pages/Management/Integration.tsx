import React, { useEffect, useState } from 'react'
import { Button, Card, Spin, Space, Divider, Empty, Table, Tag, Alert, Modal, Form, Input, Tooltip } from 'antd'
import { Copy, Warning, Trash, Plus } from '@phosphor-icons/react'
import { useAuth } from '../../../contexts/AuthContext'
import { integrationService } from '../../../services/integrationService'
import { IntegrationTokenListItem } from '../../../types/integration'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { getWebhookUrl } from '../../../config/apiConfig'

const Integration: React.FC = () => {
  const ui = useUiFeedback()
  const { token } = useAuth()
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [form] = Form.useForm<{ name: string }>()

  const [tokens, setTokens] = useState<IntegrationTokenListItem[]>([])
  const [loading, setLoading] = useState(false)
  const [savingToken, setSavingToken] = useState(false)
  const [displayedToken, setDisplayedToken] = useState<string | null>(null)
  const [displayedTokenName, setDisplayedTokenName] = useState('')
  const [tokenModalOpen, setTokenModalOpen] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [copiedToken, setCopiedToken] = useState(false)

  const webhookUrl = getWebhookUrl()

  const fetchTokens = async () => {
    setLoading(true)
    try {
      setTokens(await integrationService.listTokens())
    } catch (_e) {
      ui.error('Erro ao carregar tokens de integração')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTokens()
  }, [token])

  const copyToClipboard = async (text: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text)
      } else {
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

  const handleCreateToken = async (values: { name: string }) => {
    setSavingToken(true)
    try {
      const response = await integrationService.createToken(values)
      setTokens((current) => [
        {
          id: response.id,
          name: response.name,
          tokenIdentifier: response.tokenIdentifier,
          ownerProfileType: response.ownerProfileType,
          createdAt: response.createdAt,
          lastUsedAt: null,
          revokedAt: null,
          isActive: true,
        },
        ...current,
      ])
      setDisplayedToken(response.token)
      setDisplayedTokenName(response.name)
      setCreateModalOpen(false)
      form.resetFields()
      setTokenModalOpen(true)
      ui.success('Token criado com sucesso')
    } catch (_e) {
      ui.error('Erro ao criar token')
    } finally {
      setSavingToken(false)
    }
  }

  const handleCopyToken = async (item: IntegrationTokenListItem) => {
    try {
      const response = await integrationService.revealToken(item.id)
      await copyToClipboard(response.token)
    } catch (_e) {
      ui.error('Erro ao copiar token')
    }
  }

  const handleRevokeToken = (item: IntegrationTokenListItem) => {
    ui.confirm({
      title: 'Revogar token de integração?',
      content: `A integração “${item.name}” deixará de funcionar imediatamente.`,
      okText: 'Revogar token',
      okType: 'danger',
      cancelText: 'Cancelar',
      onOk: async () => {
        try {
          await integrationService.revokeToken(item.id)
          setTokens((current) => current.map((tokenItem) =>
            tokenItem.id === item.id
              ? { ...tokenItem, isActive: false, revokedAt: new Date().toISOString() }
              : tokenItem,
          ))
          ui.success('Token revogado')
        } catch (_e) {
          ui.error('Erro ao revogar token')
        }
      },
    })
  }

  const handleCloseTokenModal = () => {
    setTokenModalOpen(false)
    setDisplayedToken(null)
    setDisplayedTokenName('')
  }

  const tokenColumns = [
    {
      title: 'Nome',
      dataIndex: 'name',
      key: 'name',
      width: '32%',
    },
    {
      title: 'Tipo',
      dataIndex: 'ownerProfileType',
      key: 'ownerProfileType',
      width: '18%',
      render: (value: string) => <Tag color={value === 'BROKER' ? 'blue' : 'orange'}>{value === 'BROKER' ? 'Corretor' : 'Organização'}</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      width: '16%',
      render: (active: boolean) => <Tag color={active ? 'green' : 'red'}>{active ? 'Ativo' : 'Revogado'}</Tag>,
    },
    {
      title: 'Criado em',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: '20%',
      render: (value: string) => new Date(value).toLocaleDateString('pt-BR'),
    },
    {
      title: 'Último uso',
      dataIndex: 'lastUsedAt',
      key: 'lastUsedAt',
      width: '20%',
      render: (value: string | null) => value ? new Date(value).toLocaleDateString('pt-BR') : 'Nunca usado',
    },
    {
      title: 'Ações',
      key: 'actions',
      width: '8%',
      align: 'center' as const,
      render: (_: unknown, item: IntegrationTokenListItem) => (
        <Space size={4}>
          <Tooltip title="Copiar token">
            <Button
              type="text"
              icon={<Copy size={19} />}
              aria-label={`Copiar token ${item.name}`}
              onClick={() => void handleCopyToken(item)}
              disabled={!item.isActive}
            />
          </Tooltip>
          <Tooltip title="Revogar token">
            <Button
              danger
              type="text"
              icon={<Trash size={19} />}
              aria-label={`Revogar token ${item.name}`}
              onClick={() => handleRevokeToken(item)}
              disabled={!item.isActive}
            />
          </Tooltip>
        </Space>
      ),
    },
  ]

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
      key: 'cpf',
      name: 'cpf',
      type: 'string',
      required: false,
      description: 'CPF opcional, usado para identificar o contato quando telefone e e-mail não forem informados.',
    },
    {
      key: 'source',
      name: 'source',
      type: 'string',
      required: false,
      description: 'Fonte do lead (ex: Facebook, Google, etc)',
    },
    {
      key: 'intakeChannel',
      name: 'intakeChannel',
      type: 'string',
      required: false,
      description: 'Canal de entrada: INTEGRATION, CHATBOT, WEBSITE, IMPORT ou API',
    },
    {
      key: 'utmSource',
      name: 'utmSource',
      type: 'string',
      required: false,
      description: 'UTM source: plataforma de origem, como instagram ou google',
    },
    {
      key: 'utmMedium',
      name: 'utmMedium',
      type: 'string',
      required: false,
      description: 'UTM medium: meio de marketing, como paid_social ou cpc',
    },
    {
      key: 'utmCampaign',
      name: 'utmCampaign',
      type: 'string',
      required: false,
      description: 'UTM campaign: campanha de marketing',
    },
    {
      key: 'utmContent',
      name: 'utmContent',
      type: 'string',
      required: false,
      description: 'UTM content: criativo ou posicionamento, como stories',
    },
    {
      key: 'utmTerm',
      name: 'utmTerm',
      type: 'string',
      required: false,
      description: 'UTM term: palavra-chave ou termo de busca',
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
    {
      key: 'city',
      name: 'city',
      type: 'string',
      required: false,
      description: 'Cidade de interesse do lead. Catálogo fechado - envie apenas um dos valores: ALVORADA, CACHOEIRINHA, CANOAS, ELDORADO_DO_SUL, ESTEIO, GRAVATAI, GUAIBA, NOVA_HARTZ, NOVO_HAMBURGO, POA_ZN, POA_ZS, SAO_LEOPOLDO, SAPUCAIA_DO_SUL, VIAMAO, OUTRAS',
    },
    {
      key: 'birthDate',
      name: 'birthDate',
      type: 'string (ISO 8601)',
      required: false,
      description: 'Data de nascimento do lead (ex: "1990-05-12"). Não pode ser uma data futura; a idade é derivada deste campo, não existe um campo separado de idade. Valores inválidos são descartados com aviso, sem falhar a requisição.',
    },
    {
      key: 'hasDependents',
      name: 'hasDependents',
      type: 'boolean',
      required: false,
      description: 'Indica se o lead possui dependentes. Envie true para sim, false para não, ou omita/null quando a informação for desconhecida.',
    },
    {
      key: 'monthlyIncome',
      name: 'monthlyIncome',
      type: 'number',
      required: false,
      description: 'Renda mensal do lead em reais (BRL), como número (ex: 6500.00), não como texto formatado. Deve ser maior ou igual a zero; valores negativos são descartados com aviso, sem falhar a requisição.',
    },
    {
      key: 'employmentType',
      name: 'employmentType',
      type: 'string',
      required: false,
      description: 'Tipo de vínculo empregatício do lead. Catálogo fechado - envie apenas um dos valores: CLT, EMPRESARIO, AUTONOMO_MB, FUNCIONARIO_P, ESTAGIO, MILITAR, RENDA_MISTA, ASSISTIDA, AUTONOMO_IRPF, APOSENTADO_PENSIONISTA, MOTORISTA_APLICATIVO',
    },
    {
      key: 'gender',
      name: 'gender',
      type: 'string',
      required: false,
      description: 'Gênero do lead. Catálogo fechado - envie apenas um dos valores: MASCULINO, FEMININO, CASAL',
    },
    {
      key: 'notes',
      name: 'notes',
      type: 'string',
      required: false,
      description: 'Observações livres sobre o lead',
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
        <Card
          title="Tokens de Integração"
          style={{ marginBottom: '24px' }}
          extra={
            <Button type="primary" icon={<Plus size={17} />} onClick={() => setCreateModalOpen(true)}>
              Novo token
            </Button>
          }
        >
          <Alert
            type="info"
            showIcon
            message="Cada token é independente e pode ser revogado individualmente."
            style={{ marginBottom: 16 }}
          />
          {tokens.length > 0 ? (
            <Table
              rowKey="id"
              columns={tokenColumns}
              dataSource={tokens}
              pagination={false}
              scroll={{ x: 760 }}
              size="small"
            />
          ) : (
            <Empty description="Nenhum token criado" />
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
                      cpf: '12345678900',
                      source: 'Facebook',
                      campaignId: 'camp_123',
                      campaignName: 'Campanha de Verão',
                      externalLeadId: 'lead_456',
                      city: 'CANOAS',
                      birthDate: '1990-05-12',
                      hasDependents: true,
                      monthlyIncome: 6500.0,
                      employmentType: 'CLT',
                      gender: 'MASCULINO',
                      notes: 'Busca apartamento de dois quartos',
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
                <strong>Erro (403):</strong> Token revogado ou sem autorização
              </p>
            </div>

            {/* Important Notes */}
            <Alert
              message="Informações importantes"
              description={
                <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
                  <li>Os tokens não expiram automaticamente</li>
                  <li>Gerar um novo token não invalida os tokens existentes</li>
                  <li>Revogar um token invalida somente aquela integração</li>
                  <li>
                    Se receber um erro 401 ou 403, verifique o token e seu status. Se ele foi revogado, crie um novo e atualize a integração
                  </li>
                  <li>Todos os campos opcionais podem ser omitidos</li>
                  <li>
                    Um valor inválido em um campo de perfil (ex: renda negativa ou data de nascimento no futuro) é
                    descartado com aviso nos logs - o lead ainda é criado normalmente com os demais dados válidos. A
                    requisição só falha quando nenhuma informação de contato (nome, e-mail ou telefone) é enviada.
                  </li>
                  <li>
                    Os campos <code>city</code>, <code>employmentType</code> e <code>gender</code> usam catálogos
                    fechados (mesmos valores do formulário de lead e dos relatórios). Envie apenas os códigos
                    listados na tabela de campos - valores fora do catálogo são gravados como recebidos, mas não
                    serão reconhecidos pelos filtros e agrupamentos do sistema.
                  </li>
                  <li>
                    O campo <code>leadOrigin</code> (Origem do Lead) não é aceito neste payload: ele continua sendo
                    derivado automaticamente do campo <code>source</code>.
                  </li>
                  <li>
                    Os campos <code>vgv</code>, <code>analysisNotes</code>, <code>brokerName</code>, <code>cca</code>,{' '}
                    <code>builderName</code> e <code>projectName</code> não são aceitos por este endpoint - são
                    preenchidos internamente pela equipe durante a análise, atribuição e vinculação do lead. Valores
                    enviados ficam preservados apenas no log bruto da integração, sem efeito no lead.
                  </li>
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
                  cpf: '2. Field data: CPF',
                  externalLeadId: '2. Lead ID',
                  source: '2. Platform',
                  adSetId: '2. Ad set ID',
                  adSetName: '2. Adset name',
                  campaignId: '2. Campaign ID',
                  campaignName: '2. Campaign name',
                  adId: '2. Ad ID',
                  adName: '2. Ad name',
                  formId: '2. Form ID',
                  city: '2. Field data: City',
                  birthDate: '2. Field data: Date of birth',
                  hasDependents: '2. Field data: Has dependents',
                  monthlyIncome: '2. Field data: Income',
                  employmentType: '2. Field data: Employment type',
                  gender: '2. Field data: Gender',
                },
                null,
                2
              )}
            </pre>
          </div>
        </Card>
      </Spin>

      <Modal
        open={createModalOpen}
        onCancel={() => { setCreateModalOpen(false); form.resetFields() }}
        title="Novo token de integração"
        okText="Criar token"
        cancelText="Cancelar"
        confirmLoading={savingToken}
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateToken}>
          <Form.Item
            name="name"
            label="Nome da integração"
            rules={[{ required: true, message: 'Informe um nome para o token.' }, { max: 120, message: 'Use no máximo 120 caracteres.' }]}
          >
            <Input placeholder="Ex.: Leads do Facebook" maxLength={120} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={tokenModalOpen}
        onCancel={handleCloseTokenModal}
        onOk={handleCloseTokenModal}
        title={`Token: ${displayedTokenName}`}
        cancelButtonProps={{ style: { display: 'none' } }}
        okText="Fechar"
        closable
        maskClosable={false}
      >
        <Alert
          message="Mantenha este token protegido"
          description="Não compartilhe este valor publicamente."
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
