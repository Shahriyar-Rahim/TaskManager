import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'


import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Sessions from './pages/Sessions.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
            <Route path='/' element={<App />}>
              <Route index element={<Navigate to="/dashboard" replace />}/>
              <Route path='login' element={<Login />} />
              <Route path='register' element={<Register />}/>
              
              <Route element={<ProtectedRoute />} >
                <Route path='dashboard' element={<Dashboard />} />
                <Route path='sessions' element={<Sessions />}/>
              </Route>
            </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
