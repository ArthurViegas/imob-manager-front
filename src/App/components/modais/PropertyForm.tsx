import React from 'react'
import type { Property } from '../../../services/propertyService'
import PropertyFormScrollable from './PropertyFormScrollable'

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (property: Property) => void
  onDeleted?: () => void
  initialValues?: Partial<Property>
  onImagesUpdated?: (propertyId: string, images: Property['images'] extends (infer T)[] ? T[] : Property['images']) => void
}

const PropertyForm: React.FC<Props> = (props) => <PropertyFormScrollable {...props} />

export default PropertyForm