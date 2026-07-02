import { createContext, useContext, ReactNode, useState } from 'react'

export interface HeaderControls {
  periodSelector?: ReactNode
  refreshButton?: ReactNode
}

interface HeaderControlsContextType {
  controls: HeaderControls
  setControls: (controls: HeaderControls) => void
}

const HeaderControlsContext = createContext<HeaderControlsContextType | undefined>(undefined)

export const HeaderControlsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [controls, setControls] = useState<HeaderControls>({})

  return (
    <HeaderControlsContext.Provider value={{ controls, setControls }}>
      {children}
    </HeaderControlsContext.Provider>
  )
}

export const useHeaderControls = () => {
  const context = useContext(HeaderControlsContext)
  if (!context) {
    throw new Error('useHeaderControls must be used within HeaderControlsProvider')
  }
  return context
}
