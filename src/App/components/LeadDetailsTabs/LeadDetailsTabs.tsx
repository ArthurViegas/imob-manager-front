import React, { useEffect, useState } from 'react'
import { Tabs } from 'antd'
import LeadDetailsContent from '../LeadDetailsContent'
import ActivityTimeline from '../ActivityTimeline/ActivityTimeline'
import { getLeadActivityLog } from '../../../services/activityLogService'
import type { ActivityLogEntry } from '../../../types/activityLog'
import type { Lead } from '../../../types/lead'
import type { Tag } from '../../../types/tag'
import { useUiFeedback } from '../../../hooks/useUiFeedback'

interface LeadDetailsTabsProps {
  lead: Lead
  resolveBrokerName?: (lead: Lead) => string | undefined
  availableTags?: Tag[]
  onTagsChange?: (lead: Lead, tagIds: string[]) => void
  onActiveTabChange?: (key: string) => void
}

const LeadDetailsTabs: React.FC<LeadDetailsTabsProps> = ({ lead, resolveBrokerName, availableTags = [], onTagsChange, onActiveTabChange }) => {
  const ui = useUiFeedback()
  const [activeKey, setActiveKey] = useState('details')
  const [entries, setEntries] = useState<ActivityLogEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setActiveKey('details')
    setEntries([])
    setLoaded(false)
    onActiveTabChange?.('details')
  }, [lead.id])

  const loadActivityLog = async () => {
    if (loading) return
    setLoading(true)
    try {
      const page = await getLeadActivityLog(lead.id)
      setEntries(page.items)
      setLoaded(true)
    } catch {
      ui.error('Não foi possível carregar o histórico de atividades.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Tabs
      activeKey={activeKey}
      onChange={(key) => {
        setActiveKey(key)
        onActiveTabChange?.(key)
        if (key === 'history' && !loaded) void loadActivityLog()
      }}
      items={[
        {
          key: 'details',
          label: 'Informações',
          children: (
            <LeadDetailsContent
              lead={lead}
              resolveBrokerName={resolveBrokerName}
              showActivityTimeline={false}
              showLegacyHistory={false}
              availableTags={availableTags}
              onTagsChange={onTagsChange ? (tagIds) => onTagsChange(lead, tagIds) : undefined}
            />
          ),
        },
        {
          key: 'history',
          label: 'Históricos',
          children: (
            <ActivityTimeline
              entries={entries}
              loading={loading}
              loaded={loaded}
              onLoad={() => void loadActivityLog()}
            />
          ),
        },
      ]}
    />
  )
}

export default LeadDetailsTabs
