import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import type { PropertyImage } from '../../../services/propertyService'

interface Props {
  images: PropertyImage[]
  initialIndex?: number
  open?: boolean
  onClose?: () => void
}

const ImageCarousel: React.FC<Props> = ({ images, initialIndex = 0, open, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const sortedImages = [...images].sort((a, b) => a.sortOrder - b.sortOrder)

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : sortedImages.length - 1))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < sortedImages.length - 1 ? prev + 1 : 0))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      handlePrev()
    } else if (e.key === 'ArrowRight') {
      handleNext()
    } else if (e.key === 'Escape') {
      onClose?.()
    }
  }

  const currentImage = sortedImages[currentIndex]

  if (!currentImage) return null

  const carouselContent = (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: 20,
          right: 20,
          background: 'rgba(255, 255, 255, 0.2)',
          border: 'none',
          borderRadius: '50%',
          width: 40,
          height: 40,
          fontSize: 24,
          color: 'white',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'background 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)')}
      >
        ×
      </button>

      {/* Main image */}
      <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '80vh' }}>
        <img
          src={currentImage.url}
          alt={currentImage.name || 'Property image'}
          style={{
            maxWidth: '100%',
            maxHeight: '80vh',
            objectFit: 'contain',
            borderRadius: 8,
          }}
        />

        {/* Previous button */}
        <button
          onClick={handlePrev}
          style={{
            position: 'absolute',
            left: -60,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(255, 255, 255, 0.2)',
            border: 'none',
            borderRadius: '50%',
            width: 50,
            height: 50,
            fontSize: 24,
            color: 'white',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)')}
        >
          ‹
        </button>

        {/* Next button */}
        <button
          onClick={handleNext}
          style={{
            position: 'absolute',
            right: -60,
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(255, 255, 255, 0.2)',
            border: 'none',
            borderRadius: '50%',
            width: 50,
            height: 50,
            fontSize: 24,
            color: 'white',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)')}
        >
          ›
        </button>
      </div>

      {/* Thumbnail strip */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          marginTop: 20,
          padding: '10px 20px',
          maxWidth: '90vw',
          overflowX: 'auto',
        }}
      >
        {sortedImages.map((img, idx) => (
          <img
            key={img.id}
            src={img.url}
            alt={img.name || 'Thumbnail'}
            onClick={() => setCurrentIndex(idx)}
            style={{
              width: 60,
              height: 60,
              objectFit: 'cover',
              borderRadius: 4,
              cursor: 'pointer',
              opacity: idx === currentIndex ? 1 : 0.5,
              border: idx === currentIndex ? '2px solid white' : '2px solid transparent',
              transition: 'opacity 0.2s, border 0.2s',
            }}
            onMouseEnter={(e) => {
              if (idx !== currentIndex) {
                e.currentTarget.style.opacity = '0.8'
              }
            }}
            onMouseLeave={(e) => {
              if (idx !== currentIndex) {
                e.currentTarget.style.opacity = '0.5'
              }
            }}
          />
        ))}
      </div>

      {/* Image counter */}
      <div style={{ color: 'white', marginTop: 10, fontSize: 14 }}>
        {currentIndex + 1} / {sortedImages.length}
      </div>
    </div>
  )

  return createPortal(carouselContent, document.body)
}

export default ImageCarousel
