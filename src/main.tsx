import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { App } from './App'
import './styles.css'

const StudioRoot = lazy(() => import('./StudioRoot'))
const ButterflyDemo = lazy(() => import('./ButterflyDemo'))

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Suspense fallback={<div className="route-loading" aria-label="Chargement" />}>
        <Routes>
          <Route path="/studio/*" element={<StudioRoot />} />
          <Route path="/creer" element={<StudioRoot />} />
          <Route path="/butterfly" element={<ButterflyDemo />} />
          <Route path="/*" element={<App />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  </React.StrictMode>,
)
