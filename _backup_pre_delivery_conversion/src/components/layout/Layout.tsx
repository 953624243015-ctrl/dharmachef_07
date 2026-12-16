import React from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import DharmaChat from '../chat/DharmaChat'
import CookingTimer from '../timer/CookingTimer'

interface LayoutProps {
  children: React.ReactNode
  hideFooter?: boolean
}

export default function Layout({ children, hideFooter = false }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-brand-cream">
      <Navbar />
      <main className="flex-1 pt-16">
        {children}
      </main>
      {!hideFooter && <Footer />}
      {/* Global floating components */}
      <DharmaChat />
      <CookingTimer />
    </div>
  )
}
