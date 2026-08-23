import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App'
import { Provider } from 'react-redux'
import { store } from './redux/Store'
import { HeaderControlsProvider } from './contexts/HeaderControlsContext'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <HeaderControlsProvider>
        <App />
      </HeaderControlsProvider>
    </QueryClientProvider>
  </Provider>

)
