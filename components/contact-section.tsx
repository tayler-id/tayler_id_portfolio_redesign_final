'use client'

import { RevealLines } from './reveal-lines'
import React, { useState } from 'react'

const FORMSPREE = 'https://formspree.io/f/xbdwqbaw'

// Direct routes, as a plain ruled list. No icon tiles, no cards.
const direct = [
  { label: 'Email', value: 'ramsay.tayler@gmail.com', href: 'mailto:ramsay.tayler@gmail.com' },
  { label: 'LinkedIn', value: 'in/tayler-ramsay', href: 'https://linkedin.com/in/tayler-ramsay' },
  { label: 'GitHub', value: 'tayler-id', href: 'https://github.com/tayler-id' },
]

const fieldClass =
  'w-full border border-border bg-card px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-foreground focus:outline-none'

export function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus('idle')
    try {
      const response = await fetch(FORMSPREE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(formData),
      })
      if (response.ok) {
        setSubmitStatus('success')
        setFormData({ name: '', email: '', subject: '', message: '' })
      } else {
        setSubmitStatus('error')
      }
    } catch {
      setSubmitStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      id="contact"
      className="relative border-t border-border pt-20 pb-24 sm:pt-24 sm:pb-28"
      aria-labelledby="contact-heading"
    >
      <div className="shell relative z-10">
        <div className="mb-16 sm:mb-20">
          <div className="measure-wide">
            <RevealLines
              as="h2"
              lines={['The shortest path is email.']}
              className="font-display t-section mb-4"
            />
            <p className="t-body max-w-[36rem]">
              I read every message. The fastest way in is a paragraph about what
              you are working on and what is currently in the way of it.
            </p>
          </div>
        </div>

        <div className="measure-media grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          {/* Direct routes */}
          <div>
            <h3 className="font-display t-sub border-b border-foreground/25 pb-3">Direct</h3>
            <dl className="scroll-rows divide-y divide-border">
              {direct.map((item) => (
                <div key={item.label} className="grid grid-cols-[6rem_1fr] gap-4 py-4">
                  <dt className="label pt-1">{item.label}</dt>
                  <dd>
                    <a
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="border-b border-border pb-0.5 text-base text-foreground hover:border-foreground transition-colors focus-ring"
                    >
                      {item.value}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>

            <p className="t-meta mt-8 max-w-[26rem]">
              Based in York County, Pennsylvania. Remote only, and happy to
              travel for the parts of the work that are better in a room.
            </p>
          </div>

          {/* Form */}
          <div>
            <h3 className="font-display t-sub border-b border-foreground/25 pb-3">Or write here</h3>
            <form
              onSubmit={handleSubmit}
              action={FORMSPREE}
              method="POST"
              className="space-y-4 pt-6"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className="label mb-1.5 block">
                    Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="email" className="label mb-1.5 block">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="label mb-1.5 block">
                  Subject
                </label>
                <input
                  id="subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="message" className="label mb-1.5 block">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  value={formData.message}
                  onChange={handleInputChange}
                  className={`${fieldClass} resize-y`}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-foreground px-6 py-3 text-base font-medium text-background transition-colors hover:bg-foreground/85 disabled:opacity-50 focus-ring"
              >
                {isSubmitting ? 'Sending' : 'Send'}
              </button>

              {/* Status: a neutral hairline box, a kicker word, and the message.
                  It works in greyscale and is not the loudest thing on screen. */}
              {submitStatus !== 'idle' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="border border-border bg-card px-4 py-3"
                >
                  <div className="label mb-1">
                    {submitStatus === 'success' ? 'Sent' : 'Did not send'}
                  </div>
                  <p className="text-sm text-foreground/80">
                    {submitStatus === 'success'
                      ? 'Thank you. It reached me, and I will reply myself.'
                      : 'Something broke on the way out. Email ramsay.tayler@gmail.com directly and it will get to me.'}
                  </p>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
