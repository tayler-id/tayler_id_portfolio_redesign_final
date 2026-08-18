'use client'

/**
 * A style guide rendered from the real theme object the demos run on, not from
 * hand-copied hex values. If a token changes in tokens.ts, this page changes
 * with it, which is the whole argument for having a token layer in the first
 * place: the swatch and the shipped component read the same source.
 */

import React from 'react'
import { THEMES, type ProjectKey, type ProjectTheme } from './demos/_system/tokens'

type SwatchGroup = {
  title: string
  note: string
  items: { name: string; token: keyof ProjectTheme }[]
}

const GROUPS: SwatchGroup[] = [
  {
    title: 'Surfaces',
    note: 'A tinted pad behind white cards. The tint is what separates the application from the page it is embedded in. Card and raised card share a value in most themes; elevation is carried by the border and shadow, not by the fill.',
    items: [
      { name: 'Pad', token: 'pad' },
      { name: 'Card', token: 'cardBg' },
      { name: 'Border', token: 'border' },
      { name: 'Border, strong', token: 'borderStrong' },
    ],
  },
  {
    title: 'Text',
    note: 'Three weights of ink. Tertiary is for hints and units, never for anything a decision depends on.',
    items: [
      { name: 'Primary', token: 'textPrimary' },
      { name: 'Secondary', token: 'textSecondary' },
      { name: 'Tertiary', token: 'textTertiary' },
      { name: 'Inverse', token: 'textInverse' },
    ],
  },
  {
    title: 'Action and brand',
    note: 'Where the action colour and the brand accent resolve to the same value, that is one decision, not two — and it is marked as such below rather than drawn twice.',
    items: [
      { name: 'CTA', token: 'cta' },
      { name: 'CTA, hover', token: 'ctaHover' },
      { name: 'Accent', token: 'accent' },
    ],
  },
  {
    title: 'Status',
    note: 'Each state is a foreground and a background that pass together, so a status never depends on colour alone.',
    items: [
      { name: 'Positive', token: 'positive' },
      { name: 'Positive, ground', token: 'positiveBg' },
      { name: 'Negative', token: 'negative' },
      { name: 'Negative, ground', token: 'negativeBg' },
    ],
  },
]

const TYPE_SCALE = [
  { px: 18, weight: 700, name: 'Step heading', use: 'One question per screen' },
  { px: 14, weight: 600, name: 'Field label', use: 'Above every input' },
  { px: 13, weight: 400, name: 'Body', use: 'Help text and descriptions' },
  { px: 12, weight: 600, name: 'Meta', use: 'Units, hints, inline status' },
  { px: 10.5, weight: 400, name: 'Legal', use: 'Disclosure copy, set by compliance' },
]

export function DesignSystemGuide({
  project = 'tdbank',
  label = 'TD Bank',
}: {
  project?: ProjectKey
  label?: string
}) {
  const theme = THEMES[project]

  const radii: { name: string; value: string }[] = [
    { name: 'sm', value: theme.radiusSm },
    { name: 'md', value: theme.radiusMd },
    { name: 'lg', value: theme.radiusLg },
    { name: 'xl', value: theme.radiusXl },
  ]

  return (
    <section
      aria-label={`${label} design system`}
      className="scroll-rise border-t border-border pt-8"
    >
      <h4 className="font-display t-sub mb-2">
        The design system inside the platform
      </h4>
      <p className="t-body measure mb-10">
        Every partner runs the same product on its own tokens. {label} is one
        theme set: surfaces, ink, action colour, status pairs, radii and type
        scale. The demo above renders from exactly these values, so the swatches
        below are the implementation rather than a picture of it.
      </p>

      {/* Colour */}
      <div className="mb-12 grid gap-x-10 gap-y-9 sm:grid-cols-2">
        {GROUPS.map((group) => (
          <div key={group.title}>
            <h5 className="mb-1 text-base font-semibold">{group.title}</h5>
            <p className="t-meta mb-4 max-w-[30rem]">{group.note}</p>
            <dl className="divide-y divide-border border-t border-border">
              {group.items.map((item, i) => {
                const value = theme[item.token] as string
                // If an earlier token in this group already resolved to this
                // exact value, this is an alias, not a separate decision.
                // Drawing a second identical chip would claim otherwise, which
                // is how the guide ended up showing three of the same colour.
                const aliasOf = group.items
                  .slice(0, i)
                  .find((prev) => (theme[prev.token] as string).toLowerCase() === value.toLowerCase())
                return (
                  <div
                    key={item.name}
                    className="flex items-center gap-4 py-2.5"
                  >
                    {aliasOf ? (
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center border border-dashed border-border text-muted-foreground"
                      >
                        &#8801;
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="h-8 w-8 shrink-0 border border-border"
                        style={{ background: value }}
                      />
                    )}
                    <dt className="flex-1 text-base">
                      {item.name}
                      {aliasOf && (
                        <span className="t-meta ml-2 text-muted-foreground">
                          same value as {aliasOf.name.toLowerCase()}
                        </span>
                      )}
                    </dt>
                    <dd className="tabular text-base text-muted-foreground">
                      {value.toUpperCase()}
                    </dd>
                  </div>
                )
              })}
            </dl>
          </div>
        ))}
      </div>

      {/* Type */}
      <div className="mb-12">
        <h5 className="mb-1 text-base font-semibold">Type scale</h5>
        <p className="t-meta mb-4 max-w-[34rem]">
          Five steps, no more. A financing form is read under pressure, so the
          scale is tight and the jumps are large enough to be unmistakable.
        </p>
        <dl className="divide-y divide-border border-t border-border">
          {TYPE_SCALE.map((step) => (
            <div
              key={step.name}
              className="grid items-baseline gap-x-6 gap-y-1 py-4 sm:grid-cols-[4.5rem_1fr_12rem]"
            >
              <dt className="tabular text-base text-muted-foreground">
                {step.px}px
              </dt>
              <dd
                style={{
                  fontFamily: theme.fontFamily,
                  fontSize: `${step.px}px`,
                  fontWeight: step.weight,
                  color: theme.textPrimary,
                }}
              >
                {step.name}
              </dd>
              <dd className="t-meta">{step.use}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Geometry */}
      <div>
        <h5 className="mb-1 text-base font-semibold">Radius</h5>
        <p className="t-meta mb-4 max-w-[34rem]">
          Corner radius encodes hierarchy: inputs and buttons share one value,
          cards a larger one, and the pill is reserved for status chips.
        </p>
        <div className="flex flex-wrap gap-4">
          {radii.map((r) => (
            <div key={r.name} className="w-[6.5rem]">
              <div
                aria-hidden="true"
                className="mb-2 h-16 w-full border border-border"
                style={{ background: theme.cardBg, borderRadius: r.value }}
              />
              <div className="text-base">{r.name}</div>
              <div className="t-meta tabular">{r.value}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
