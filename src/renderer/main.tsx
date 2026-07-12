import React from 'react'
import ReactDOM from 'react-dom/client'
import { I18nProvider } from './i18n'
import { ErrorBoundary } from './components/ErrorBoundary'
import App from './App'
import './styles/global.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <I18nProvider>
        <App />
      </I18nProvider>
    </ErrorBoundary>
  </React.StrictMode>
)
