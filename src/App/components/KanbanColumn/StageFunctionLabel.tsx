import React from 'react'
import { theme } from 'antd'
import type { PipelineStage } from '../../../types/pipelineStage'

const StageFunctionLabel: React.FC<{ stage: PipelineStage }> = ({ stage }) => {
  const { token } = theme.useToken()
  return (
    <span>
      <span style={{ color: token.colorTextSecondary }}>Função: </span>
      <span style={{ color: token.colorText, fontWeight: 600 }}>
        {stage.requiredStageType?.name ?? 'Nenhuma função'}
      </span>
    </span>
  )
}

export default StageFunctionLabel
