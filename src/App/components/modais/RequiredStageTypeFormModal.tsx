import React, { useEffect } from 'react'
import { Modal, Form, Input, Button, Select } from 'antd'
import { PipelineType } from '../../../types/pipelineType'

interface RequiredStageTypeFormModalProps {
  open: boolean
  submitting?: boolean
  pipelineType: PipelineType
  onCancel: () => void
  onSubmit: (code: string, name: string, description: string | undefined, pipelineType: PipelineType | undefined) => void
}

const ANY_PIPELINE_VALUE = 'any'

const normalizeToCode = (name: string): string => {
  return name.trim().replace(/[\s-]+/g, '_').toUpperCase()
}

const RequiredStageTypeFormModal: React.FC<RequiredStageTypeFormModalProps> = ({
  open,
  submitting,
  pipelineType,
  onCancel,
  onSubmit,
}) => {
  const [form] = Form.useForm()

  const currentPipelineLabel = pipelineType === PipelineType.Sale ? 'Somente Vendas' : 'Somente Leads'

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        code: '',
        name: '',
        description: '',
        pipelineScope: pipelineType,
      })
    }
  }, [open, pipelineType, form])

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    form.setFieldValue('code', normalizeToCode(e.target.value))
  }

  const handleFinish = (values: { code: string; name: string; description?: string; pipelineScope: PipelineType | typeof ANY_PIPELINE_VALUE }) => {
    const scopedPipelineType = values.pipelineScope === ANY_PIPELINE_VALUE ? undefined : values.pipelineScope
    onSubmit(values.code.trim(), values.name.trim(), values.description?.trim() || undefined, scopedPipelineType)
  }

  return (
    <Modal
      open={open}
      title="Nova Função de Etapa"
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item
          name="name"
          label="Nome"
          rules={[{ required: true, message: 'Informe o nome da função' }, { max: 100, message: 'Máximo de 100 caracteres' }]}
        >
          <Input placeholder="Ex: Permitido Vendas" autoFocus onChange={handleNameChange} />
        </Form.Item>

        <Form.Item
          name="code"
          label="Código"
          extra="Identificador estável usado internamente."
        >
          <Input disabled placeholder="Ex: PERMITIDO_VENDAS" />
        </Form.Item>

        <Form.Item name="description" label="Descrição">
          <Input.TextArea placeholder="Descreva o propósito desta função" rows={3} maxLength={500} />
        </Form.Item>

        <Form.Item name="pipelineScope" label="Funil">
          <Select>
            <Select.Option value={pipelineType}>{currentPipelineLabel}</Select.Option>
            <Select.Option value={ANY_PIPELINE_VALUE}>Qualquer funil</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
          <Button onClick={onCancel} style={{ marginRight: 8 }}>
            Cancelar
          </Button>
          <Button type="primary" htmlType="submit" loading={submitting}>
            Criar Função
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default RequiredStageTypeFormModal
