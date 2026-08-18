'use client'

import React, { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { Button } from './ui/button'
import { cn } from '@/lib/utils'
import { useMotionPreference } from '@/hooks/use-reduced-motion'
import { scrollTo } from '@/components/motion/scroll-provider'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const { scrollY } = useScroll()
  const motionPref = useMotionPreference()
  const noAnimation = motionPref !== 'regular'
  const pathname = usePathname()
  const router = useRouter()

  // Reaches a FULLY opaque 1, not 0.95. At 0.95 body copy passing underneath
  // was still legible through the bar and collided with the nav labels.
  const headerOpacity = useTransform(scrollY, [0, 80], [0.92, 1])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // No icons. An icon beside every nav label is the house style of every
  // generated portfolio; the words are already the shortest possible label.
  const navItems = [
    { href: '#about', label: 'About' },
    { href: '#skills', label: 'Craft' },
    { href: '#projects', label: 'Work' },
    { href: '#contact', label: 'Contact' },
  ]

  const handleNavClick = (href: string) => {
    setIsMenuOpen(false)
    // Off the home page (case-study routes etc.), navigate back to home with hash
    // so the browser scrolls to the section after the page loads.
    if (pathname !== '/') {
      router.push(`/${href}`)
      return
    }
    const element = document.querySelector(href)
    scrollTo(element as HTMLElement)
  }

  return (
    <>
      {/* Skip to main content link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      >
        Skip to main content
      </a>

      <motion.header
        className={cn(
          "vt-header fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          isScrolled ? "py-2" : "py-4"
        )}
        role="banner"
      >
        <motion.div
          className="absolute inset-0 bg-background border-b border-border backdrop-blur-md"
          style={{ opacity: headerOpacity }}
        />

        <div className="shell relative z-10">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <motion.a
              href="#hero"
              onClick={(e) => {
                e.preventDefault()
                handleNavClick('#hero')
              }}
              className="flex items-center gap-3 group"
              whileHover={noAnimation ? {} : { scale: 1.05 }}
              whileTap={noAnimation ? {} : { scale: 0.95 }}
              aria-label="Tayler.id - Go to top"
            >
              <div className="logo-mark w-10 h-10" aria-hidden="true" />
              <span className="font-display text-2xl leading-none text-foreground">
                tayler<span className="text-muted-foreground">.id</span>
              </span>
            </motion.a>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
              {navItems.map((item, index) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault()
                    handleNavClick(item.href)
                  }}
                  className="label hover:text-foreground transition-colors relative py-1"
                  initial={noAnimation ? {} : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={noAnimation ? {} : { delay: 0.05 * index }}
                >
                  {item.label}
                  <motion.span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 left-0 right-0 h-px bg-foreground origin-left"
                    initial={{ scaleX: 0 }}
                    whileHover={noAnimation ? {} : { scaleX: 1 }}
                    transition={{ duration: 0.25 }}
                  />
                </motion.a>
              ))}
            </nav>

            {/* Header Actions */}
            <div className="flex items-center gap-3">
              {/* Mobile Menu Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden relative"
                aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={isMenuOpen}
                aria-controls="mobile-menu"
              >
                <motion.div
                  animate={noAnimation ? {} : { rotate: isMenuOpen ? 90 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  {isMenuOpen ? (
                    <X className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                  ) : (
                    <Menu className="h-[1.2rem] w-[1.2rem]" aria-hidden="true" />
                  )}
                </motion.div>
              </Button>
            </div>
          </div>
        </div>

      </motion.header>

      {/* Mobile Menu */}
      <motion.div
        id="mobile-menu"
        initial={{ opacity: 0, y: -100 }}
        animate={{
          opacity: isMenuOpen ? 1 : 0,
          y: isMenuOpen ? 0 : -100,
          pointerEvents: isMenuOpen ? 'auto' : 'none'
        }}
        transition={noAnimation ? { duration: 0 } : { duration: 0.3, ease: 'easeInOut' }}
        className="fixed top-16 left-0 right-0 z-40 md:hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <div className="bg-background border-b border-border">
          <div className="shell py-6">
            <nav className="flex flex-col gap-4" aria-label="Mobile navigation">
              {navItems.map((item, index) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault()
                    handleNavClick(item.href)
                  }}
                  className="flex items-baseline justify-between gap-3 border-b border-border py-3 text-foreground/80 hover:text-foreground transition-colors"
                  initial={noAnimation ? {} : { opacity: 0, x: -12 }}
                  animate={{ opacity: isMenuOpen ? 1 : 0, x: isMenuOpen ? 0 : -12 }}
                  transition={noAnimation ? { duration: 0 } : { delay: index * 0.06, duration: 0.25 }}
                >
                  <span className="font-display text-2xl leading-none">{item.label}</span>
                </motion.a>
              ))}
            </nav>
          </div>
        </div>
      </motion.div>

      {/* Mobile Menu Overlay */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isMenuOpen ? 1 : 0 }}
        transition={noAnimation ? { duration: 0 } : { duration: 0.3 }}
        className={cn(
          "fixed inset-0 bg-foreground/20 z-30 md:hidden",
          isMenuOpen ? "pointer-events-auto" : "pointer-events-none"
        )}
        onClick={() => setIsMenuOpen(false)}
        aria-hidden="true"
      />
    </>
  )
}
