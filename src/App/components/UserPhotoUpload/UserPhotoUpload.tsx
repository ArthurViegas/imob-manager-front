import { useCallback, useEffect, useRef, useState } from 'react'
import { Avatar, Button, Image as AntImage, Modal, Popover, Slider, Space, Typography, Upload } from 'antd'
import type { UploadProps } from 'antd'
import { CameraOutlined, DeleteOutlined, EditOutlined, EyeOutlined, UploadOutlined } from '@ant-design/icons'
import Cropper, { type Area } from 'react-easy-crop'
import { useUiFeedback } from '../../../hooks/useUiFeedback'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

type UserPhotoUploadProps = {
  value?: string | null
  onChange: (file: File | null) => void
  onRemovePersisted?: () => Promise<void>
  disabled?: boolean
  loading?: boolean
  resetSignal?: number
}

const createImage = (source: string): Promise<HTMLImageElement> => new Promise((resolve, reject) => {
  const image = new Image()
  image.onload = () => resolve(image)
  image.onerror = reject
  image.src = source
})

const createCroppedFile = async (source: string, area: Area): Promise<File> => {
  const image = await createImage(source)
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Não foi possível preparar a imagem.')

  canvas.width = area.width
  canvas.height = area.height
  context.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    area.width,
    area.height,
  )

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9))
  if (!blob) throw new Error('Não foi possível preparar a imagem.')
  return new File([blob], 'profile-photo.jpg', { type: 'image/jpeg' })
}

const UserPhotoUpload = ({
  value,
  onChange,
  onRemovePersisted,
  disabled = false,
  loading = false,
  resetSignal = 0,
}: UserPhotoUploadProps) => {
  const ui = useUiFeedback()
  const sourceUrlRef = useRef<string | null>(null)
  const previewUrlRef = useRef<string | null>(null)
  const [photoActionsOpen, setPhotoActionsOpen] = useState(false)
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [cropOpen, setCropOpen] = useState(false)
  const [sourceUrl, setSourceUrl] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [removing, setRemoving] = useState(false)
  const [photoHovered, setPhotoHovered] = useState(false)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [cropping, setCropping] = useState(false)

  const revokeSourceUrl = useCallback(() => {
    if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current)
    sourceUrlRef.current = null
  }, [])

  const revokePreviewUrl = useCallback(() => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = null
  }, [])

  useEffect(() => {
    revokePreviewUrl()
    setPreviewUrl(null)
  }, [resetSignal, revokePreviewUrl])

  useEffect(() => () => {
    revokeSourceUrl()
    revokePreviewUrl()
  }, [revokePreviewUrl, revokeSourceUrl])

  const handleBeforeUpload: UploadProps['beforeUpload'] = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      ui.error('Tipo de arquivo não permitido. Use JPEG, PNG ou WebP.')
      return false
    }
    if (file.size > MAX_FILE_SIZE) {
      ui.error('A foto deve ter no máximo 10MB.')
      return false
    }

    revokeSourceUrl()
    const nextSourceUrl = URL.createObjectURL(file)
    sourceUrlRef.current = nextSourceUrl
    setSourceUrl(nextSourceUrl)
    setPickerOpen(false)
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setCropOpen(true)
    return false
  }

  const handleCrop = async () => {
    if (!sourceUrl || !croppedAreaPixels) return
    setCropping(true)
    try {
      const file = await createCroppedFile(sourceUrl, croppedAreaPixels)
      revokePreviewUrl()
      const nextPreviewUrl = URL.createObjectURL(file)
      previewUrlRef.current = nextPreviewUrl
      setPreviewUrl(nextPreviewUrl)
      onChange(file)
      setCropOpen(false)
      revokeSourceUrl()
      setSourceUrl(null)
    } catch {
      ui.error('Não foi possível preparar a foto.')
    } finally {
      setCropping(false)
    }
  }

  const handleCancelCrop = () => {
    setCropOpen(false)
    setSourceUrl(null)
    revokeSourceUrl()
  }

  const handleRemove = async () => {
    const hadPendingPreview = Boolean(previewUrl)
    if (hadPendingPreview) {
      revokePreviewUrl()
      setPreviewUrl(null)
      onChange(null)
      return
    }

    if (!value) return

    if (onRemovePersisted) {
      setRemoving(true)
      try {
        await onRemovePersisted()
        onChange(null)
      } finally {
        setRemoving(false)
      }
      return
    }

    onChange(null)
  }

  const displayedPhoto = previewUrl || value
  const photoActions = (
    <Space direction="vertical" size={6} style={{ width: 150 }}>
      {displayedPhoto && (
        <Button
          type="text"
          block
          icon={<EyeOutlined />}
          onClick={() => {
            setPhotoActionsOpen(false)
            setImagePreviewOpen(true)
          }}
          style={{ textAlign: 'left' }}
        >
          Visualizar foto
        </Button>
      )}
      <Button
        type="text"
        block
        icon={<UploadOutlined />}
        onClick={() => {
          setPhotoActionsOpen(false)
          setPickerOpen(true)
        }}
        disabled={disabled || loading || removing}
        style={{ textAlign: 'left' }}
      >
        Adicionar foto
      </Button>
      {displayedPhoto && (
        <Button
          type="text"
          block
          danger
          icon={<DeleteOutlined />}
          onClick={() => {
            setPhotoActionsOpen(false)
            void handleRemove()
          }}
          disabled={disabled || loading || removing}
          loading={removing}
          style={{ textAlign: 'left' }}
        >
          Remover foto
        </Button>
      )}
    </Space>
  )

  return (
    <Space direction="vertical" size={12} align="center" style={{ width: '100%', marginBottom: 24 }}>
      <Space align="center" size={16} style={{ width: '100%', justifyContent: 'center' }}>
        <Popover
          open={photoActionsOpen}
          content={photoActions}
          placement="rightTop"
          align={{ offset: [8, 0] }}
          trigger="click"
          onOpenChange={setPhotoActionsOpen}
        >
          <div
            onMouseEnter={() => setPhotoHovered(true)}
          onMouseLeave={() => setPhotoHovered(false)}
          style={{ position: 'relative', width: 88, height: 88, flexShrink: 0 }}
        >
          <Avatar
            size={88}
            src={displayedPhoto || undefined}
            icon={!displayedPhoto ? <CameraOutlined /> : undefined}
            alt="Foto de perfil"
          />
          <button
            type="button"
            aria-label={displayedPhoto ? 'Editar foto de perfil' : 'Adicionar foto de perfil'}
            onClick={() => setPhotoActionsOpen(true)}
            onFocus={() => setPhotoHovered(true)}
            onBlur={() => setPhotoHovered(false)}
            disabled={disabled || loading || removing}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              border: 0,
              borderRadius: '50%',
              background: 'rgba(0, 0, 0, 0.62)',
              color: '#fff',
              cursor: disabled || loading || removing ? 'not-allowed' : 'pointer',
              opacity: photoHovered || !displayedPhoto ? 1 : 0,
              transition: 'opacity 160ms ease',
            }}
          >
            <EditOutlined />
          </button>
        </div>
        </Popover>
      </Space>

      <Modal
        open={pickerOpen}
        title={displayedPhoto ? 'Editar foto de perfil' : 'Adicionar foto de perfil'}
        onCancel={() => setPickerOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Upload.Dragger
          accept=".jpg,.jpeg,.png,.webp"
          showUploadList={false}
          maxCount={1}
          beforeUpload={handleBeforeUpload}
          disabled={disabled || loading || removing}
          style={{ padding: '16px 0' }}
        >
          <p className="ant-upload-drag-icon"><UploadOutlined /></p>
          <p className="ant-upload-text">Clique ou arraste uma nova foto</p>
          <p className="ant-upload-hint">JPEG, PNG ou WebP. Até 10MB. A foto será recortada em formato quadrado.</p>
        </Upload.Dragger>
      </Modal>

      <Modal
        open={imagePreviewOpen}
        title="Foto de perfil"
        onCancel={() => setImagePreviewOpen(false)}
        footer={null}
        centered
        destroyOnClose
      >
        {displayedPhoto && (
          <AntImage
            src={displayedPhoto}
            alt="Foto de perfil"
            preview={false}
            style={{ display: 'block', maxWidth: '100%', maxHeight: '70vh', margin: '0 auto' }}
          />
        )}
      </Modal>

      <Modal
        open={cropOpen}
        title="Ajustar foto de perfil"
        onCancel={handleCancelCrop}
        onOk={() => void handleCrop()}
        okText="Usar foto"
        cancelText="Cancelar"
        confirmLoading={cropping}
        destroyOnClose
      >
        <div style={{ position: 'relative', height: 320, background: '#111' }}>
          {sourceUrl && (
            <Cropper
              image={sourceUrl}
              crop={crop}
              zoom={zoom}
              aspect={1}
              cropShape="round"
              showGrid
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
            />
          )}
        </div>
        <Typography.Text type="secondary">Zoom</Typography.Text>
        <Slider min={1} max={3} step={0.1} value={zoom} onChange={setZoom} aria-label="Zoom da foto" />
      </Modal>
    </Space>
  )
}

export default UserPhotoUpload
