import React from 'react'
import { ConfigProvider, App as AntApp } from 'antd'
import ptBR from 'antd/locale/pt_BR'
import Router from './Routes/Router'

const App: React.FC = () => {
  return (
    <ConfigProvider
      locale={ptBR}
      theme={{
        components: {
          Message: { zIndexPopup: 9999 },
          Notification: { zIndexPopup: 9999 },
        },
      }}
    >
      <AntApp>
        <Router />
      </AntApp>
    </ConfigProvider>
  )
}

export default App
