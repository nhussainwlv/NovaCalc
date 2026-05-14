import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CalculatorPage } from './pages/CalculatorPage'
import './styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CalculatorPage />
  </StrictMode>,
)
