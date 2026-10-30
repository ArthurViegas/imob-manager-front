import { createContext, useCallback, useContext, ReactNode, useState } from 'react'

export interface HeaderControls {
  periodSelector?: ReactNode
  refreshButton?: ReactNode
}

type SetHeaderControls = (controls: HeaderControls) => void

interface HeaderControlsContextType {
  controls: HeaderControls
  setControls: SetHeaderControls
}

const HeaderControlsContext = createContext<HeaderControls | undefined>(undefined)
const HeaderControlsSetterContext = createContext<SetHeaderControls | undefined>(undefined)

export const HeaderControlsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [controls, setControlsState] = useState<HeaderControls>({})

  const setControls = useCallback<SetHeaderControls>((nextControls) => {
    setControlsState((currentControls) => (
      currentControls.periodSelector === nextControls.periodSelector &&
      currentControls.refreshButton === nextControls.refreshButton
        ? currentControls
        : nextControls
    ))
  }, [])

  return (
    <HeaderControlsSetterContext.Provider value={setControls}>
      <HeaderControlsContext.Provider value={controls}>
        {children}
      </HeaderControlsContext.Provider>
    </HeaderControlsSetterContext.Provider>
  )
}

export const useHeaderControls = (): HeaderControlsContextType => {
  const controls = useContext(HeaderControlsContext)
  const setControls = useContext(HeaderControlsSetterContext)

  if (controls === undefined || setControls === undefined) {
    throw new Error('useHeaderControls must be used within HeaderControlsProvider')
  }

  return { controls, setControls }
}

export const useSetHeaderControls = (): SetHeaderControls => {
  const setControls = useContext(HeaderControlsSetterContext)

  if (setControls === undefined) {
    throw new Error('useSetHeaderControls must be used within HeaderControlsProvider')
  }

  return setControls
}
