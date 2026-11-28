import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import './index.css'
import { AppProvider } from './state'
import { TopBar, Sheet, Toast } from './ui'
import { Landing, About } from './screens/landing'

// Landing ships in the first chunk; everything else loads on demand (and is precached by the SW).
const youth = () => import('./screens/youth')
const YouthShell = lazy(() => youth().then((m) => ({ default: m.YouthShell })))
const Find = lazy(() => youth().then((m) => ({ default: m.Find })))
const Qualify = lazy(() => youth().then((m) => ({ default: m.Qualify })))
const Talk = lazy(() => youth().then((m) => ({ default: m.Talk })))
const Me = lazy(() => youth().then((m) => ({ default: m.Me })))
const worker = () => import('./screens/worker')
const Caseload = lazy(() => worker().then((m) => ({ default: m.Caseload })))
const YouthDetail = lazy(() => worker().then((m) => ({ default: m.YouthDetail })))
const City = lazy(() => import('./screens/city').then((m) => ({ default: m.City })))
const Story = lazy(() => import('./screens/story').then((m) => ({ default: m.Story })))

function Shell() {
  const { pathname } = useLocation()
  return (
    <div className="mx-auto min-h-dvh max-w-[480px] bg-paper sm:border-x sm:border-line">
      <TopBar />
      <main key={pathname.split('/').slice(0, 2).join('/')}>
        <Suspense fallback={<div className="min-h-[60dvh]" />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/youth" element={<YouthShell />}>
            <Route index element={<Navigate to="find" replace />} />
            <Route path="find" element={<Find />} />
            <Route path="qualify" element={<Qualify />} />
            <Route path="talk" element={<Talk />} />
            <Route path="me" element={<Me />} />
          </Route>
          <Route path="/worker" element={<Caseload />} />
          <Route path="/worker/:id" element={<YouthDetail />} />
          <Route path="/city" element={<City />} />
          <Route path="/about" element={<About />} />
          <Route path="/story/:who/:step" element={<Story />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </main>
      <Sheet />
      <Toast />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <AppProvider><Shell /></AppProvider>
    </HashRouter>
  </StrictMode>,
)
