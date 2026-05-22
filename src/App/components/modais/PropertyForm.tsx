import React, { useEffect, useState } from 'react'
import { Modal, Form, Input, Switch, Select, App } from 'antd'
import type { Property } from '../../../services/propertyService'
import { createProperty, updateProperty } from '../../../services/propertyService'
import { getCompanies, type Company } from '../../../services/companyService'

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (property: Property) => void
  initialValues?: Partial<Property>
}

const PropertyForm: React.FC<Props> = ({ open, onCancel, onSaved, initialValues }) => {
  const { message } = App.useApp()
  const [form] = Form.useForm()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      form.resetFields()
      form.setFieldsValue({
        enablePdfUnitImport: initialValues?.enablePdfUnitImport ?? false,
        ...(initialValues ?? {}),
      })
      // fetch companies para o select
      const fetchCompanies = async () => {
        try {
          const comps = await getCompanies()
          setCompanies(comps)
        } catch (e) {
          console.error(e)
        }
      }

      fetchCompanies()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialValues])

  const handleFinish = async (values: any) => {
    setLoading(true)
    try {
      if (initialValues?.id) {
        const updated = await updateProperty(initialValues.id, values)
        message.success('Empreendimento atualizado com sucesso!')
        if (typeof onSaved === 'function' && updated) {
          onSaved(updated as Property)
        }
        onCancel()
      } else {
        const created = await createProperty(values)
        if (created?.id) {
          message.success('Empreendimento cadastrado com sucesso!')
          if (typeof onSaved === 'function') {
            onSaved(created)
          }
          onCancel()
        } else {
          message.error('Erro ao cadastrar empreendimento')
        }
      }
    } catch (e) {
      console.error(e)
      message.error('Erro ao salvar empreendimento')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title={initialValues ? 'Editar Empreendimento' : 'Cadastrar Empreendimento'}
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      okText={initialValues ? 'Salvar' : 'Cadastrar'}
      cancelText="Cancelar"
    >
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item name="companyId" label="Construtora" rules={[{ required: true, message: 'Selecione a construtora' }]}>
          <Select placeholder="Selecione">
            {companies.map(c => (
              <Select.Option key={c.id} value={c.id}>{c.name}</Select.Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="name" label="Nome" rules={[{ required: true, message: 'Informe o nome' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="cnpj" label="CNPJ" rules={[{ required: true, message: 'Informe o CNPJ' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="isActive" label="Status" valuePropName="checked">
          <Switch checkedChildren="Ativo" unCheckedChildren="Inativo" />
        </Form.Item>
        <Form.Item
          name="enablePdfUnitImport"
          label="Importar unidades via PDF"
          valuePropName="checked"
          tooltip="Permite importar unidades a partir de uma tabela de preços em PDF"
        >
          <Switch checkedChildren="Ativado" unCheckedChildren="Desativado" />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default PropertyForm