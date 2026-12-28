import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './style.css'

const telegram = window.Telegram?.WebApp
telegram?.ready()
telegram?.expand()
telegram?.setHeaderColor?.('#160d25')
telegram?.setBackgroundColor?.('#160d25')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)