import type { MenuProps } from 'antd'
import { Tag } from '@phosphor-icons/react'
import type { PipelineStage } from '../types/pipelineStage'
import StageFunctionLabel from '../App/components/KanbanColumn/StageFunctionLabel'

export function stageFunctionMenuItems(stage: PipelineStage): NonNullable<MenuProps['items']> {
  return [
    {
      key: 'stage-function',
      disabled: true,
      icon: <Tag size={14} />,
      label: <StageFunctionLabel stage={stage} />,
      style: { cursor: 'default' },
    },
    { type: 'divider' },
  ]
}
