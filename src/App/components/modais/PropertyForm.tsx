import React from 'react'
import type { Property } from '../../../services/propertyService'
import PropertyFormScrollable from './PropertyFormScrollable'
import PropertyFormWizard from './PropertyFormWizard'

export type PropertyFormVariant = 'scrollable' | 'wizard'

interface Props {
  open: boolean
  onCancel: () => void
  onSaved?: (property: Property) => void
  initialValues?: Partial<Property>
  variant?: PropertyFormVariant
  onImagesUpdated?: (propertyId: string, images: Property['images'] extends (infer T)[] ? T[] : Property['images']) => void
}

const PropertyForm: React.FC<Props> = ({ variant = 'scrollable', ...rest }) => {
  if (variant === 'wizard') {
    return <PropertyFormWizard {...rest} />
  }
  return <PropertyFormScrollable {...rest} />
}

export default PropertyForm