import React, { useEffect } from 'react'
import { Modal, Form, Input, Button, ColorPicker, Select } from 'antd'
import type { Color } from 'antd/es/color-picker'
import { useThemeMode } from '../../../contexts/ThemeContext'
import { PipelineStage } from '../../../types/pipelineStage'
import { RequiredStageType } from '../../../types/requiredStageType'
import { PipelineType } from '../../../types/pipelineType'

interface PipelineStageFormModalProps {
  open: boolean
  stage?: PipelineStage | null
  submitting?: boolean
  pipelineType?: PipelineType
  requiredStageTypes?: RequiredStageType[]
  onCancel: () => void
  onSubmit: (name: string, color: string, requiredStageTypeId: number | undefined) => void
}

const DEFAULT_COLOR = '#1890ff'
const NO_FUNCTION_VALUE = 0

const PipelineStageFormModal: React.FC<PipelineStageFormModalProps> = ({
  open,
  stage,
  submitting,
  pipelineType,
  requiredStageTypes,
  onCancel,
  onSubmit,
}) => {
  const { mode } = useThemeMode()
  const isDark = mode === 'dark'
  const [form] = Form.useForm()

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        name: stage?.name ?? '',
        color: stage?.color ?? DEFAULT_COLOR,
        requiredStageTypeId: stage?.requiredStageType?.id ?? NO_FUNCTION_VALUE,
      })
    }
  }, [open, stage, form])

  const handleFinish = (values: { name: string; color: string | Color; requiredStageTypeId?: number }) => {
    const color = typeof values.color === 'string' ? values.color : values.color?.toHexString?.() ?? DEFAULT_COLOR
    const requiredStageTypeId =
      values.requiredStageTypeId && values.requiredStageTypeId !== NO_FUNCTION_VALUE
        ? values.requiredStageTypeId
        : undefined
    onSubmit(values.name.trim(), color, requiredStageTypeId)
  }

  const filteredOptions = requiredStageTypes?.filter(
    (t) => !t.pipelineType || t.pipelineType === pipelineType?.toString(),
  ) ?? []

  return (
    <Modal
      open={open}
      title={stage ? 'Editar Etapa do Funil' : 'Nova Etapa do Funil'}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
      styles={{
        content: {
          background: isDark ? '#0D1126' : '#f9fafc',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          boxShadow: isDark ? '0 20px 60px rgba(0,0,0,0.65)' : '0 25px 80px rgba(15,23,42,0.25)',
          borderRadius: 20,
        },
      }}
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} initialValues={{ color: DEFAULT_COLOR }}>
        <Form.Item
          name="name"
          label="Nome da Etapa"
          rules={[{ required: true, message: 'Informe o nome da etapa' }, { max: 60, message: 'Máximo de 60 caracteres' }]}
        >
          <Input placeholder="Ex: Documentação Pendente" autoFocus />
        </Form.Item>

        <Form.Item name="color" label="Cor">
          <ColorPicker format="hex" />
        </Form.Item>

        <Form.Item name="requiredStageTypeId" label="Função da etapa">
          <Select placeholder="Nenhuma função do sistema" optionFilterProp="label">
            <Select.Option value={NO_FUNCTION_VALUE}>Nenhuma função</Select.Option>
            {filteredOptions.map((t) => (
              <Select.Option key={t.id} value={t.id}>
                {t.name}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Button onClick={onCancel} style={{ marginRight: 8 }}>
            Cancelar
          </Button>
          <Button type="primary" htmlType="submit" loading={submitting}>
            {stage ? 'Salvar' : 'Criar Etapa'}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default PipelineStageFormModal
