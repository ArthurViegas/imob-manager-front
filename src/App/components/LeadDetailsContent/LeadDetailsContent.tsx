import React, { useEffect, useState } from 'react'
import { Button, Col, Row, Tag, Timeline, Tooltip, Typography, theme } from 'antd'
import {
  ArrowRight,
  Briefcase,
  Building,
  ClockCounterClockwise,
  House,
  Info,
  Tag as TagIcon,
  User as UserIcon,
} from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import { getBusinessStatusTagColor } from '../../../utils/statusTagColors'
import dayjs from 'dayjs'
import FormSectionCard from '../forms/FormSectionCard'
import { formatBRL, formatPhoneNumber, toTitleCase } from '../../common/helpers'
import { useUiFeedback } from '../../../hooks/useUiFeedback'
import { INTAKE_CHANNEL_LABELS } from '../../../types/leadAttribution'
import { getLeadActivityLog } from '../../../services/activityLogService'
import type { ActivityLogEntry } from '../../../types/activityLog'
import ActivityTimeline from '../ActivityTimeline/ActivityTimeline'
import LeadTagsQuickMenu from '../LeadTags/LeadTagsQuickMenu'
import LeadTagsDisplay, { LeadTagsEmptyState } from '../LeadTags/LeadTagsDisplay'
import type { Tag as LeadTag } from '../../../types/tag'
import { getLeadBusinessStatusHistory, getLeadDistributionHistory } from '../../../services/leadBusinessStatusService'
import type { LeadBusinessStatusHistoryEntry } from '../../../types/leadBusinessStatus'
import { DISTRIBUTION_METHOD_LABELS, type LeadDistributionHistoryEntry } from '../../../types/leadAttribution'
import {
  BUILDER_NAME_OPTIONS,
  CCA_OPTIONS,
  CITY_OPTIONS,
  EMPLOYMENT_TYPE_OPTIONS,
  GENDER_OPTIONS,
  getLabelFromValue,
} from '../../../constants/leadConstants'
import {
  LEAD_STATUS_COLORS,
  LEAD_STATUS_LABELS,
  getLeadSourceLabel,
  type Lead,
} from '../../../types/lead'
interface LeadDetailsContentProps {
  lead: Lead
  resolveBrokerName?: (lead: Lead) => string | undefined
  showActivityTimeline?: boolean
  showLegacyHistory?: boolean
  availableTags?: LeadTag[]
  onTagsChange?: (tagIds: string[]) => void
}

const fieldLabelStyle: React.CSSProperties = { fontSize: '12px' }
const fieldValueStyle: React.CSSProperties = { fontSize: '16px', fontWeight: 500, marginTop: '4px' }

const Field: React.FC<{ label: string; info?: string; children: React.ReactNode }> = ({ label, info, children }) => (
  <div>
    <Typography.Text type="secondary" style={fieldLabelStyle}>
      {label}
      {info && (
        <Tooltip title={info} placement="top">
          <Info size={11} style={{ marginLeft: 4, verticalAlign: '-1px', cursor: 'help' }} />
        </Tooltip>
      )}
    </Typography.Text>
    <div style={fieldValueStyle}>{children}</div>
  </div>
)

const formatDateTime = (value?: string) => (value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '-')

// Shared read-only lead details body used by the Kanban and Management
// detail modals. Keeps both surfaces visually identical and compact.
const LeadDetailsContent: React.FC<LeadDetailsContentProps> = ({
  lead,
  resolveBrokerName,
  showActivityTimeline = true,
  showLegacyHistory = true,
  availableTags = [],
  onTagsChange,
}) => {
  const navigate = useNavigate()
  const { token } = theme.useToken()
  const ui = useUiFeedback()
  const [activityLog, setActivityLog] = useState<ActivityLogEntry[]>([])
  const [activityLogLoading, setActivityLogLoading] = useState(false)
  const [activityLogLoaded, setActivityLogLoaded] = useState(false)
  const [history, setHistory] = useState<LeadBusinessStatusHistoryEntry[]>([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyLoaded, setHistoryLoaded] = useState(false)
  const [distributionHistory, setDistributionHistory] = useState<LeadDistributionHistoryEntry[]>([])
  const [distributionHistoryLoading, setDistributionHistoryLoading] = useState(false)
  const [distributionHistoryLoaded, setDistributionHistoryLoaded] = useState(false)

  const brokerName = resolveBrokerName?.(lead) ?? lead.assignedBrokerName

  const analysisStatusNode = lead.analysisDoneAt ? (
    <Tag color="green">Análise Concluída</Tag>
  ) : lead.sentToAnalysisAt ? (
    <Tag color="orange">Em Análise</Tag>
  ) : (
    <Tag>Não enviado</Tag>
  )
  const businessStatusNode = !lead.sentToAnalysisAt ? (
    <Tag>Não enviado para análise</Tag>
  ) : lead.businessStatus ? (
    <Tag color={getBusinessStatusTagColor(lead.businessStatus.order)}>{`${lead.businessStatus.order} - ${lead.businessStatus.name}`}</Tag>
  ) : (
    '-'
  )

  const distributionMethod = lead.currentDistributionMethod
  const distributionLabel = !distributionMethod || distributionMethod === 'NONE'
    ? null
    : distributionMethod === 'ROULETTE' && lead.leadRouletteName
      ? `${DISTRIBUTION_METHOD_LABELS.ROULETTE} ${lead.leadRouletteName}`
      : DISTRIBUTION_METHOD_LABELS[distributionMethod] ?? distributionMethod

  useEffect(() => {
    setActivityLog([])
    setActivityLogLoaded(false)
    setHistory([])
    setHistoryLoaded(false)
    setDistributionHistory([])
    setDistributionHistoryLoaded(false)
  }, [lead.id])

  const handleLoadActivityLog = async () => {
    if (activityLogLoading) return
    try {
      setActivityLogLoading(true)
      const page = await getLeadActivityLog(lead.id)
      setActivityLog(page.items)
      setActivityLogLoaded(true)
    } catch {
      ui.error('Não foi possível carregar o histórico de atividades.')
    } finally {
      setActivityLogLoading(false)
    }
  }

  const handleLoadHistory = async () => {
    if (historyLoading) return
    setHistoryLoading(true)
    try {
      setHistory(await getLeadBusinessStatusHistory(lead.id))
      setHistoryLoaded(true)
    } catch {
      ui.error('Não foi possível carregar o histórico de status.')
    } finally {
      setHistoryLoading(false)
    }
  }

  const handleLoadDistributionHistory = async () => {
    if (distributionHistoryLoading) return
    setDistributionHistoryLoading(true)
    try {
      setDistributionHistory(await getLeadDistributionHistory(lead.id))
      setDistributionHistoryLoaded(true)
    } catch {
      ui.error('Não foi possível carregar o histórico de distribuição.')
    } finally {
      setDistributionHistoryLoading(false)
    }
  }

  return (
    <>
      {lead.contactInfoRestricted && (
        <div
          style={{
            marginBottom: 16,
            padding: '10px 14px',
            borderRadius: 10,
            background: 'rgba(250, 173, 20, 0.12)',
            border: '1px solid rgba(250, 173, 20, 0.35)',
            fontSize: 13,
            color: token.colorText,
          }}
        >
          Dados de contato e informações pessoais ficam visíveis após o aceite do lead.
        </div>
      )}

      {lead.isLockedByOtherSale && (
        <div style={{ marginBottom: 16 }}>
          <Tag color="warning">Comprou em outro funil</Tag>
          <Typography.Text type="secondary"> Este atendimento foi encerrado porque o contato gerou uma venda em outro atendimento.</Typography.Text>
        </div>
      )}
      {lead.autoMatchNote && (
        <div style={{ marginBottom: 16 }}>
          <Typography.Text type="secondary">{lead.autoMatchNote}</Typography.Text>
        </div>
      )}

      <FormSectionCard icon={<TagIcon size={16} />} title="Tags" color="#13C2C2">
        {onTagsChange ? (
          <LeadTagsQuickMenu
            tags={availableTags}
            selectedTagIds={lead.tags?.map((tag) => tag.id) ?? []}
            onChange={onTagsChange}
          >
            <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', minHeight: 22 }}>
              {lead.tags && lead.tags.length > 0 ? (
                <LeadTagsDisplay tags={lead.tags} />
              ) : (
                <LeadTagsEmptyState />
              )}
            </div>
          </LeadTagsQuickMenu>
        ) : lead.tags && lead.tags.length > 0 ? (
          <LeadTagsDisplay tags={lead.tags} />
        ) : (
          <LeadTagsEmptyState />
        )}
      </FormSectionCard>

      <FormSectionCard icon={<UserIcon size={16} />} title="Informações Pessoais" color="#FF7A18">
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Field label="Nome">{lead.name}</Field>
          </Col>
          <Col xs={24} md={12}>
            <Field label="Telefone">{formatPhoneNumber(lead.phoneNumber)}</Field>
          </Col>
          <Col xs={24} md={12}>
            <Field label="CPF">{lead.cpf || '-'}</Field>
          </Col>
        </Row>
        <Row gutter={16} style={{ marginTop: '16px' }}>
          <Col xs={24} md={12}>
            <Field label="E-mail">{lead.email || '-'}</Field>
          </Col>
          <Col xs={24} md={12}>
            <Field label="Gênero">{getLabelFromValue(GENDER_OPTIONS, lead.gender)}</Field>
          </Col>
        </Row>
        <Row gutter={16} style={{ marginTop: '16px' }}>
          <Col xs={24} md={12}>
            <Field label="Data de nascimento">{lead.birthDate ? dayjs(lead.birthDate).format('DD/MM/YYYY') : '-'}</Field>
          </Col>
          <Col xs={24} md={12}>
            <Field label="Cidade de interesse">{getLabelFromValue(CITY_OPTIONS, lead.city)}</Field>
          </Col>
        </Row>
        <Row gutter={16} style={{ marginTop: '16px' }}>
          <Col xs={24} md={8}>
            <Field label="Possui dependentes">
              {lead.hasDependents == null ? '-' : lead.hasDependents ? 'Sim' : 'Não'}
            </Field>
          </Col>
          <Col xs={24} md={8}>
            <Field label="Renda mensal">{lead.monthlyIncome != null ? formatBRL(lead.monthlyIncome) : '-'}</Field>
          </Col>
          <Col xs={24} md={8}>
            <Field label="Tipo de Emprego">{getLabelFromValue(EMPLOYMENT_TYPE_OPTIONS, lead.employmentType)}</Field>
          </Col>
        </Row>
        <Row gutter={16} style={{ marginTop: '16px' }}>
          <Col span={24}>
            <Field label="Observações do Lead">
              <span style={{ fontSize: '14px', fontWeight: 400, whiteSpace: 'pre-wrap' }}>{lead.notes || '-'}</span>
            </Field>
          </Col>
        </Row>
      </FormSectionCard>

      <FormSectionCard
        icon={<Briefcase size={16} />}
        title="Origem e Análise"
        color="#722ED1"
        extra={(
          <Tooltip
            title={(
              <div style={{ maxWidth: 360 }}>
                <div style={{ marginBottom: 6 }}>
                  <strong>Como ler:</strong> "o lead veio do Instagram, capturado no anúncio 02 SOBRADO,
                  entrou por integração e foi distribuído pela roleta 100."
                </div>
                <div><strong>Entrada:</strong> como o lead chegou ao CRM (manual, integração, chatbot).</div>
                <div><strong>Fonte:</strong> plataforma de marketing que gerou o lead (Instagram, Facebook, Google).</div>
                <div><strong>Meio:</strong> tipo de tráfego (social pago, orgânico, e-mail, CPC).</div>
                <div><strong>Conteúdo:</strong> anúncio ou criativo específico que atraiu o lead.</div>
                <div style={{ marginTop: 8 }}>
                  <strong>Distribuído por:</strong> quem encaminhou o lead dentro da operação
                  (roleta, manual, corretor direto). Distribuição não é origem de marketing.
                </div>
              </div>
            )}
          >
            <Info size={16} style={{ color: token.colorTextSecondary, cursor: 'help' }} />
          </Tooltip>
        )}
      >
        <Row gutter={16}>
          <Col xs={24} md={6}>
            <Field
              label="Entrada"
              info="Como o lead chegou ao CRM: cadastro manual, integração (Make/API), chatbot, site ou importação."
            >
              {INTAKE_CHANNEL_LABELS[lead.intakeChannel ?? 'UNKNOWN'] ?? lead.intakeChannel ?? '-'}
              {distributionLabel && (
                <div style={{ fontSize: '12px', fontWeight: 400, color: token.colorTextSecondary, marginTop: 2 }}>
                  Distribuído por: {distributionLabel}
                </div>
              )}
            </Field>
          </Col>
          <Col xs={24} md={6}>
            <Field
              label="Fonte"
              info="Plataforma de marketing que gerou o lead (Instagram, Facebook, Google). Equivale ao utm_source."
            >
              {lead.attributionSource ?? '-'}
            </Field>
          </Col>
          <Col xs={24} md={6}>
            <Field
              label="Meio"
              info="Tipo de tráfego que trouxe o lead (social pago, orgânico, e-mail, CPC). Equivale ao utm_medium. Leads da integração Meta são inferidos como social pago."
            >
              {lead.attributionMedium ?? '-'}
            </Field>
          </Col>
          <Col xs={24} md={6}>
            <Field
              label="Conteúdo"
              info="Anúncio ou criativo específico que atraiu o lead (ex.: Stories, nome do anúncio). Equivale ao utm_content."
            >
              {lead.attributionContent ?? lead.adName ?? '-'}
            </Field>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col xs={24} md={6}>
            <Field label="Status da Análise">{analysisStatusNode}</Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Enviado para análise em">{formatDateTime(lead.sentToAnalysisAt)}</Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Análise concluída em">{formatDateTime(lead.analysisDoneAt)}</Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Observações da análise">
              <Tooltip title={lead.analysisNotes || undefined}>
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: 400,
                    display: 'block',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {lead.analysisNotes || '-'}
                </span>
              </Tooltip>
            </Field>
          </Col>
        </Row>
      </FormSectionCard>

      {showLegacyHistory && <FormSectionCard icon={<TagIcon size={16} />} title="Histórico de Status" color="#13C2C2">
        <Button
          type="link"
          size="small"
          onClick={() => void handleLoadHistory()}
          loading={historyLoading}
          style={{ padding: 0 }}
        >
          {historyLoaded ? 'Atualizar histórico' : 'Ver histórico de status'}
        </Button>

        {historyLoaded && (
          history.length === 0 ? (
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
              Nenhuma alteração de status registrada.
            </Typography.Text>
          ) : (
            <Timeline
              style={{ marginTop: 16 }}
              items={history.map((entry) => ({
                color: entry.toBusinessStatusName ? 'blue' : 'gray',
                children: (
                  <div>
                    <Typography.Text strong>
                      {entry.toBusinessStatusName || 'Sem status'}
                    </Typography.Text>
                    <div style={{ color: token.colorTextSecondary, fontSize: 12 }}>
                      {entry.fromBusinessStatusName || 'Sem status'} {'→'} {entry.toBusinessStatusName || 'Sem status'}
                      {' · '}
                      {formatDateTime(entry.changedAt)}
                      {' · '}
                      {entry.changedByName || 'Sistema'}
                    </div>
                  </div>
                ),
              }))}
            />
          )
        )}
      </FormSectionCard>}

      {showLegacyHistory && <FormSectionCard icon={<TagIcon size={16} />} title="Distribuição" color="#FA8C16">
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Field label="Distribuição inicial">
              {DISTRIBUTION_METHOD_LABELS[lead.initialDistributionMethod ?? 'NONE'] ?? lead.initialDistributionMethod ?? '-'}
            </Field>
          </Col>
          <Col xs={24} md={8}>
            <Field label="Distribuição atual">
              {DISTRIBUTION_METHOD_LABELS[lead.currentDistributionMethod ?? 'NONE'] ?? lead.currentDistributionMethod ?? '-'}
            </Field>
          </Col>
          <Col xs={24} md={8}>
            <Field label="Roleta atual">
              {lead.currentDistributionMethod === 'ROULETTE' ? lead.leadRouletteName ?? '-' : '-'}
            </Field>
          </Col>
        </Row>
        <Button
          type="link"
          size="small"
          onClick={() => void handleLoadDistributionHistory()}
          loading={distributionHistoryLoading}
          style={{ padding: 0, marginTop: 12 }}
        >
          {distributionHistoryLoaded ? 'Atualizar histórico de distribuição' : 'Ver histórico de distribuição'}
        </Button>
        {distributionHistoryLoaded && (
          distributionHistory.length === 0 ? (
            <Typography.Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
              Nenhuma alteração de distribuição registrada.
            </Typography.Text>
          ) : (
            <Timeline
              style={{ marginTop: 16 }}
              items={distributionHistory.map((entry) => ({
                color: 'orange',
                children: (
                  <div>
                    <Typography.Text strong>
                      {DISTRIBUTION_METHOD_LABELS[entry.toMethod ?? ''] ?? entry.toMethod ?? 'Sem distribuição'}
                    </Typography.Text>
                    <div style={{ color: token.colorTextSecondary, fontSize: 12 }}>
                      {DISTRIBUTION_METHOD_LABELS[entry.fromMethod ?? ''] ?? entry.fromMethod ?? 'Sem distribuição'}
                      {' → '}
                      {DISTRIBUTION_METHOD_LABELS[entry.toMethod ?? ''] ?? entry.toMethod ?? 'Sem distribuição'}
                      {' · '}
                      {formatDateTime(entry.changedAt)}
                      {' · '}
                      {entry.changedByName || 'Sistema'}
                    </div>
                  </div>
                ),
              }))}
            />
          )
        )}
      </FormSectionCard>}

      {showActivityTimeline && (
        <FormSectionCard icon={<ClockCounterClockwise size={16} />} title="Histórico de atividades" color="#13C2C2">
          <ActivityTimeline
            entries={activityLog}
            loading={activityLogLoading}
            loaded={activityLogLoaded}
            onLoad={() => void handleLoadActivityLog()}
          />
        </FormSectionCard>
      )}

      <FormSectionCard icon={<Building size={16} />} title="Informações do Empreendimento" color="#FA8C16">
        <Row gutter={16}>
          <Col xs={24} md={8}>
            <Field label="Construtora">{getLabelFromValue(BUILDER_NAME_OPTIONS, lead.builderName)}</Field>
          </Col>
          <Col xs={24} md={8}>
            <Field label="Empreendimento">{lead.projectName || '-'}</Field>
          </Col>
          <Col xs={24} md={8}>
            <Field label="VGV">{lead.vgv ? `R$ ${lead.vgv}` : '-'}</Field>
          </Col>
        </Row>
      </FormSectionCard>

      <FormSectionCard icon={<House size={16} />} title="Informações Adicionais" color="#1890FF" style={{ marginBottom: 0 }}>
        <Row gutter={16}>
          <Col xs={24} md={6}>
            <Field label="Corretor Responsável">
              {lead.assignedBrokerId ? (
                <Tag color="blue">{brokerName ?? 'Corretor atribuído'}</Tag>
              ) : (
                <Tag color="default">Sem corretor atribuído</Tag>
              )}
            </Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Origem">
              <Tag color="orange">{getLeadSourceLabel(lead)}</Tag>
            </Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Cliente">
              {lead.customerId ? (
                <Tag color="green">{lead.customerName || 'Cliente'}</Tag>
              ) : (
                <Tag color="default">Não</Tag>
              )}
            </Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Venda Gerada">
              {lead.saleId ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Tag color="green" icon={<span>🏠</span>}>
                      Venda Criada
                    </Tag>
                    <span style={{ fontSize: '12px', color: token.colorTextSecondary }}>
                      #{lead.saleId.slice(0, 8)}
                    </span>
                  </div>
                  <Button
                    type="link"
                    size="small"
                    icon={<ArrowRight size={14} />}
                    onClick={() => navigate('/vendas/kanban')}
                    style={{ padding: 0, height: 'auto', color: '#52c41a', alignSelf: 'flex-start' }}
                  >
                    Abrir no Pipeline de Vendas
                  </Button>
                </div>
              ) : (
                <Tag color="default">Não</Tag>
              )}
            </Field>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginTop: '16px' }}>
          <Col xs={24} md={6}>
            <Field label="Status">{businessStatusNode}</Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Etapa">
              {lead.pipelineStageName ? (
                <Tag
                  color={LEAD_STATUS_COLORS[lead.status]}
                  style={{ maxWidth: '100%', display: 'inline-block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', verticalAlign: 'middle' }}
                >
                  {toTitleCase(lead.pipelineStageName)}
                </Tag>
              ) : (
                '-'
              )}
            </Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="CCA">{getLabelFromValue(CCA_OPTIONS, lead.cca)}</Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Situação do aceite">
              <Tag color={LEAD_STATUS_COLORS[lead.status]}>{LEAD_STATUS_LABELS[lead.status]}</Tag>
            </Field>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginTop: '16px' }}>
          <Col xs={24} md={6}>
            <Field label="Qualificação">
              {lead.isQualified === true ? (
                <Tag color="green">Apto</Tag>
              ) : lead.isQualified === false ? (
                <Tag color="red">Não apto</Tag>
              ) : (
                '-'
              )}
            </Field>
          </Col>
          {lead.isQualified === false && (
            <Col xs={24} md={18}>
              <Field label="Motivo da não aptidão">{lead.qualificationReason || '-'}</Field>
            </Col>
          )}
        </Row>

        <Row gutter={16} style={{ marginTop: '16px' }}>
          <Col xs={24} md={6}>
            <Field label="Recebido em">{formatDateTime(lead.receivedAt ?? lead.createdAt)}</Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Criado no sistema">{formatDateTime(lead.createdAt)}</Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Atualizado em">{formatDateTime(lead.updatedAt)}</Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Visita agendada">
              {lead.visitScheduled && lead.visitDate ? formatDateTime(lead.visitDate) : '-'}
            </Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Visita realizada em">{formatDateTime(lead.visitDoneAt)}</Field>
          </Col>
        </Row>

        <Row gutter={16} style={{ marginTop: '16px' }}>
          <Col xs={24} md={6}>
            <Field label="Fechamento agendado">
              {lead.closingScheduled && lead.closingDate ? formatDateTime(lead.closingDate) : '-'}
            </Field>
          </Col>
          <Col xs={24} md={6}>
            <Field label="Fechamento realizado em">{formatDateTime(lead.closingDoneAt)}</Field>
          </Col>
        </Row>
      </FormSectionCard>
    </>
  )
}

export default LeadDetailsContent
