import { lazy, Suspense } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing.jsx'

// Cada herramienta es su propio chunk: abrir una no descarga las demás.
const Lente = lazy(() => import('./tools/Lente.jsx'))
const Codice = lazy(() => import('./tools/Codice.jsx'))
const Pulso = lazy(() => import('./tools/Pulso.jsx'))
const Trazo = lazy(() => import('./tools/Trazo.jsx'))
const Prosa = lazy(() => import('./tools/Prosa.jsx'))
const Folio = lazy(() => import('./tools/Folio.jsx'))

const loader = <div className="loader">abriendo herramienta…</div>

export default function App() {
  return (
    <HashRouter>
      <Suspense fallback={loader}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/tool/lente" element={<Lente />} />
          <Route path="/tool/codice" element={<Codice />} />
          <Route path="/tool/pulso" element={<Pulso />} />
          <Route path="/tool/trazo" element={<Trazo />} />
          <Route path="/tool/prosa" element={<Prosa />} />
          <Route path="/tool/folio" element={<Folio />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </HashRouter>
  )
}
