import React, { useEffect } from 'react'
import { Modal, Form, Input, Button, ColorPicker } from 'antd'
import type { Color } from 'antd/es/color-picker'
import { PipelineStage } from '../../../types/pipelineStage'
import { PipelineType } from '../../../types/pipelineType'

interface PipelineStageFormModalProps {
  open: boolean
  stage?: PipelineStage | null
  submitting?: boolean
  pipelineType?: PipelineType
  onCancel: () => void
  onSubmit: (name: string, color: string) => void
}

const DEFAULT_COLOR = '#1890ff'

const PipelineStageFormModal: React.FC<PipelineStageFormModalProps> = ({ open, stage, submitting, pipelineType, onCancel, onSubmit }) => {
  const [form] = Form.useForm()

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        name: stage?.name ?? '',
        color: stage?.color ?? DEFAULT_COLOR,
      })
    }
  }, [open, stage, form])

  const handleFinish = (values: { name: string; color: string | Color }) => {
    const color = typeof values.color === 'string' ? values.color : values.color?.toHexString?.() ?? DEFAULT_COLOR
    onSubmit(values.name.trim(), color)
  }

  return (
    <Modal
      open={open}
      title={stage ? 'Editar Etapa do Funil' : 'Nova Etapa do Funil'}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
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
