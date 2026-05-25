import React, { useState, useCallback, useEffect, useRef } from 'react'
import { Upload, Image, Button, App, Spin, Empty, Popconfirm } from 'antd'
import {
  PlusOutlined,
  DeleteOutlined,
  HolderOutlined,
  LoadingOutlined,
} from '@ant-design/icons'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { PropertyImage } from '../../../services/propertyService'
import {
  uploadPropertyImage,
  bulkUploadPropertyImages,
  deletePropertyImage,
  reorderPropertyImages,
} from '../../../services/imageService'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_IMAGES_PER_PROPERTY = 15

export interface StagedFile {
  uid: string
  file: File
  previewUrl: string
}

interface Props {
  propertyId?: string
  initialImages?: PropertyImage[]
  stagedFiles?: StagedFile[]
  onStagedFilesChange?: (files: StagedFile[]) => void
  onImagesChange?: (images: PropertyImage[]) => void
  disabled?: boolean
}

interface SortableImageCardProps {
  image: PropertyImage
  onDelete: (id: string) => void
  deleting: string | null
}

const SortableImageCard: React.FC<SortableImageCardProps> = ({ image, onDelete, deleting }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: image.id,
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: 'relative',
    width: 104,
    height: 104,
    borderRadius: 8,
    overflow: 'hidden',
    border: '1px solid #d9d9d9',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#fafafa',
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <div
        {...listeners}
        style={{
          position: 'absolute',
          top: 4,
          left: 4,
          cursor: 'grab',
          zIndex: 2,
          background: 'rgba(255,255,255,0.85)',
          borderRadius: 4,
          padding: '2px 4px',
          lineHeight: 1,
        }}
      >
        <HolderOutlined style={{ fontSize: 14, color: '#8c8c8c' }} />
      </div>
      <Image
        src={image.url}
        alt={image.name || 'Property image'}
        width={100}
        height={100}
        style={{ objectFit: 'cover' }}
        preview={{ mask: false }}
      />
      <Popconfirm
        title="Excluir imagem?"
        description="Esta ação não pode ser desfeita."
        onConfirm={() => onDelete(image.id)}
        okText="Excluir"
        cancelText="Cancelar"
        okButtonProps={{ danger: true }}
      >
        <Button
          type="text"
          danger
          size="small"
          icon={deleting === image.id ? <LoadingOutlined /> : <DeleteOutlined />}
          disabled={deleting === image.id}
          style={{
            position: 'absolute',
            top: 4,
            right: 4,
            zIndex: 2,
            background: 'rgba(255,255,255,0.85)',
            borderRadius: 4,
          }}
        />
      </Popconfirm>
    </div>
  )
}

const PropertyImageGallery: React.FC<Props> = ({
  propertyId,
  initialImages,
  stagedFiles = [],
  onStagedFilesChange,
  onImagesChange,
  disabled = false,
}) => {
  const { message } = App.useApp()
  const [images, setImages] = useState<PropertyImage[]>(initialImages ?? [])
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const uploadInProgressRef = useRef(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  useEffect(() => {
    setImages(initialImages ?? [])
  }, [initialImages])

  const isEditMode = Boolean(propertyId)

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `Tipo "${file.type}" não permitido. Use JPEG, PNG ou WebP.`
    }
    if (file.size > MAX_FILE_SIZE) {
      return `Arquivo excede o limite de 10MB.`
    }
    return null
  }

  const handleUpload = useCallback(
    async (file: File, fileList?: File[]) => {
      // Guard: skip if already processing a batch upload
      if (uploadInProgressRef.current) return

      // Guard: only process the first file of a batch to avoid duplicate uploads
      const isFirstFile = !fileList || fileList.length === 1 || file === fileList[0]
      if (!isFirstFile) return

      const error = validateFile(file)
      if (error) {
        message.error(error)
        return
      }

      if (isEditMode && propertyId) {
        // Check if this is a bulk upload (multiple files)
        const filesToUpload = fileList && fileList.length > 1 ? fileList : [file]

        // Validate total count
        if (images.length + filesToUpload.length > MAX_IMAGES_PER_PROPERTY) {
          message.error(`Máximo de ${MAX_IMAGES_PER_PROPERTY} imagens por propriedade. Atual: ${images.length}, Tentando adicionar: ${filesToUpload.length}`)
          return
        }

        uploadInProgressRef.current = true
        setUploading(true)
        try {
          const uploaded = await bulkUploadPropertyImages(propertyId, filesToUpload)
          const updated = [...images, ...uploaded]
          setImages(updated)
          onImagesChange?.(updated)
          // Only show success message for the first file (batch upload)
          if (isFirstFile) {
            message.success(`${uploaded.length} imagem(ns) enviada(s) com sucesso!`)
          }
        } catch (err: any) {
          const msg = err?.response?.data?.message || 'Erro ao enviar imagem(ns).'
          message.error(msg)
        } finally {
          uploadInProgressRef.current = false
          setUploading(false)
        }
      } else {
        const uid = `staged-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
        const previewUrl = URL.createObjectURL(file)
        const updated = [...stagedFiles, { uid, file, previewUrl }]
        onStagedFilesChange?.(updated)
      }
    },
    [isEditMode, propertyId, images, stagedFiles, onStagedFilesChange, onImagesChange, message]
  )

  const handleDelete = useCallback(
    async (imageId: string) => {
      if (!propertyId) return
      setDeleting(imageId)
      try {
        await deletePropertyImage(propertyId, imageId)
        const updated = images.filter((img) => img.id !== imageId)
        setImages(updated)
        onImagesChange?.(updated)
        message.success('Imagem excluída.')
      } catch {
        message.error('Erro ao excluir imagem.')
      } finally {
        setDeleting(null)
      }
    },
    [propertyId, images, onImagesChange, message]
  )

  const handleDeleteStaged = useCallback(
    (uid: string) => {
      const file = stagedFiles.find((f) => f.uid === uid)
      if (file) URL.revokeObjectURL(file.previewUrl)
      onStagedFilesChange?.(stagedFiles.filter((f) => f.uid !== uid))
    },
    [stagedFiles, onStagedFilesChange]
  )

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event
      if (!over || active.id === over.id) return

      const oldIndex = images.findIndex((img) => img.id === active.id)
      const newIndex = images.findIndex((img) => img.id === over.id)
      if (oldIndex === -1 || newIndex === -1) return

      const reordered = [...images]
      const [moved] = reordered.splice(oldIndex, 1)
      reordered.splice(newIndex, 0, moved)

      const withNewOrder = reordered.map((img, idx) => ({ ...img, sortOrder: idx + 1 }))
      setImages(withNewOrder)
      onImagesChange?.(withNewOrder)

      if (propertyId) {
        try {
          await reorderPropertyImages(
            propertyId,
            withNewOrder.map((img) => ({ id: img.id, sortOrder: img.sortOrder }))
          )
        } catch {
          message.error('Erro ao reordenar imagens.')
          setImages(images)
        }
      }
    },
    [images, propertyId, onImagesChange, message]
  )

  const sortedImages = [...images].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <div>
      {/* Existing images (edit mode) - sortable */}
      {isEditMode && sortedImages.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={sortedImages.map((img) => img.id)} strategy={rectSortingStrategy}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {sortedImages.map((img) => (
                <SortableImageCard
                  key={img.id}
                  image={img}
                  onDelete={handleDelete}
                  deleting={deleting}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Staged files (create mode) */}
      {!isEditMode && stagedFiles.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {stagedFiles.map((staged) => (
            <div
              key={staged.uid}
              style={{
                position: 'relative',
                width: 104,
                height: 104,
                borderRadius: 8,
                overflow: 'hidden',
                border: '1px solid #d9d9d9',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#fafafa',
              }}
            >
              <img
                src={staged.previewUrl}
                alt="Preview"
                style={{ width: 100, height: 100, objectFit: 'cover' }}
              />
              <Button
                type="text"
                danger
                size="small"
                icon={<DeleteOutlined />}
                onClick={() => handleDeleteStaged(staged.uid)}
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  background: 'rgba(255,255,255,0.85)',
                  borderRadius: 4,
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {isEditMode && sortedImages.length === 0 && !uploading && (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Nenhuma imagem"
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Upload area */}
      {!disabled && (
        <Upload.Dragger
          accept=".jpg,.jpeg,.png,.webp"
          showUploadList={false}
          multiple
          beforeUpload={(file, fileList) => {
            void handleUpload(file, fileList)
            return false
          }}
          disabled={uploading}
          style={{ padding: '12px 0' }}
        >
          {uploading ? (
            <Spin indicator={<LoadingOutlined style={{ fontSize: 24 }} />} />
          ) : (
            <>
              <p className="ant-upload-drag-icon">
                <PlusOutlined style={{ fontSize: 24, color: '#8c8c8c' }} />
              </p>
              <p className="ant-upload-text" style={{ fontSize: 13 }}>
                Clique ou arraste imagens aqui
              </p>
              <p className="ant-upload-hint" style={{ fontSize: 11, color: '#8c8c8c' }}>
                JPEG, PNG ou WebP. Máximo 10MB por arquivo. Máximo {MAX_IMAGES_PER_PROPERTY} imagens.
              </p>
            </>
          )}
        </Upload.Dragger>
      )}
    </div>
  )
}

export default PropertyImageGallery
