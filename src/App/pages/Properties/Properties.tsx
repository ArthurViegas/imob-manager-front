import React, { useEffect, useState } from 'react'
import { Table, Tag, Button, Tooltip, Row, Col, Typography } from 'antd'
import { EditOutlined } from '@ant-design/icons'
import { getProperties, Property } from '../../../services/propertyService'
import { useAuth } from '../../../contexts/AuthContext'
import { ProfileType } from '../../../types/auth'
import PropertyForm from '../../components/modais/PropertyForm'
 
const PropertiesManagement: React.FC = () => {
   const { user } = useAuth()
   const isAdmin = user?.profileType === ProfileType.ADMIN
   const [properties, setProperties] = useState<Property[]>([])
   const [loading, setLoading] = useState(false)
   const [modalOpen, setModalOpen] = useState(false)
   const [editingProp, setEditingProp] = useState<Property | null>(null)
 
   useEffect(() => {
     const fetchAll = async () => {
       setLoading(true)
       try {
         const props = await getProperties()
         setProperties(props)
       } catch (e) {
         // Trate o erro conforme necessário
       } finally {
         setLoading(false)
       }
     }
     fetchAll()
   }, [])
 
   const handleEdit = (prop: Property) => {
     setEditingProp(prop)
     setModalOpen(true)
   }
 
   const handleOpenModal = () => {
     setEditingProp(null)
     setModalOpen(true)
   }
 
   // callback quando PropertyForm finalizar create/update
   const handlePropertySaved = async (prop: Property) => {
     // Recarrega a lista completa para garantir que os relacionamentos estejam populados
     try {
       const props = await getProperties()
       setProperties(props)
     } catch (e) {
       console.error('Erro ao recarregar empreendimentos:', e)
     }
    setModalOpen(false)
    setEditingProp(null)
   }
 
   const columns = (onEdit: (prop: Property) => void, isAdmin: boolean) => {
     const baseColumns = [
       { title: 'Nome', dataIndex: 'name', key: 'name' },
       { title: 'CNPJ', dataIndex: 'cnpj', key: 'cnpj' },
       { title: 'Construtora', dataIndex: ['company', 'name'], key: 'company',
         render: (_: any, record: Property) => record.company?.name || '-' },
       { title: 'Status', dataIndex: 'status', key: 'status',
         render: function renderStatus(status: boolean) {
           return (
             <Tag color={status ? 'green' : 'red'}>
               {status ? 'Ativo' : 'Inativo'}
             </Tag>
           )
         }
       },
     ]
     if (isAdmin) {
       baseColumns.push({
         title: 'Ações',
         key: 'actions',
         render: (_: any, record: Property) => (
           <Tooltip title="Editar">
             <Button
               type="text"
               icon={<EditOutlined />}
               onClick={() => onEdit(record)}
               aria-label="Editar Empreendimento"
             />
           </Tooltip>
         )
       } as any)
     }
     return baseColumns
   }
 
   return (
     <>
       <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
         <Col>
           <Typography.Title level={4}>Empreendimentos</Typography.Title>
         </Col>
         <Col>
           {isAdmin && <Button type="primary" onClick={handleOpenModal}>Cadastrar Empreendimento</Button>}
         </Col>
       </Row>
 
       <Table<Property> rowKey="id" columns={columns(handleEdit, isAdmin)} dataSource={properties} loading={loading} />
 
       {/* Modal extraído para componente PropertyForm */}
       <PropertyForm
         open={modalOpen}
         onCancel={() => { setModalOpen(false); setEditingProp(null); }}
         initialValues={editingProp ?? undefined}
         onSaved={handlePropertySaved}
       />
     </>
   )
 }
 
 export default PropertiesManagement
