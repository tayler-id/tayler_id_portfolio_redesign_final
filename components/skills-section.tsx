'use client'

import React from 'react'
import { SectionStage } from './section-stage'

const skillGroups = [
  {
    title: 'Design',
    skills: [
      'Visual and interaction design',
      'Design systems and tokens',
      'Figma, low fidelity to build-ready',
      'Component API design',
      'Typography, colour, elevation',
      'Motion and micro-interaction',
      'Illustration and art direction',
      'Accessibility (WCAG)',
    ],
    proof:
      'Three design systems in production across the Versatile platform: consumer, operator, and internal.',
  },
  {
    title: 'Front end',
    skills: [
      'TypeScript',
      'React / Next.js',
      'Vue',
      'CSS / Tailwind',
      'Three.js and WebGL',
      'GSAP, Web Audio, WebRTC',
      'Storybook',
      'Progressive and offline-first web apps',
    ],
    proof:
      'I ship the code for the flows I design. 12% conversion lift on 6M annual applications.',
  },
  {
    title: 'Back end',
    skills: [
      'Kotlin / Spring Boot',
      'Node.js',
      'Python / Django / FastAPI',
      'REST API design',
      'PostgreSQL and schema design',
      'pgvector, Neo4j, Redis',
      'Docker, Cloud Run, Fly.io',
      'Flyway migrations',
    ],
    proof:
      'At Versatile I design the PostgreSQL models and write the Kotlin APIs under my own interfaces: 120+ endpoints, 49+ migrations.',
  },
  {
    title: 'AI',
    skills: [
      'LangGraph agent workflows',
      'RAG on pgvector and Neo4j',
      'Model Context Protocol',
      'Streaming and tool-calling interfaces',
      'Generative UI in chat',
      'Trust, citation and verification UX',
      'Agent-orchestrated development',
      'Spec-driven, test-first delivery',
    ],
    proof:
      'Two retrieval architectures in production, and three AI products taken 0-to-1 in the past two years.',
  },
]

export function SkillsSection() {
  return (
    <SectionStage>
      <section id="skills" className="shell">
        <div className="measure-wide mb-12">
          <h2 className="font-display t-section mb-4">
            What I work in
          </h2>
          <p className="t-body max-w-[36rem]">
            The tools change per project. The constant is one person carrying the
            research, the design, the front end, and the services and schema
            underneath it.
          </p>
        </div>

        <div className="scroll-rows measure-media grid gap-x-12 gap-y-12 sm:grid-cols-2">
          {skillGroups.map((group) => (
            <div key={group.title} className="border-t border-border pt-5">
              <h3 className="font-display t-sub text-foreground mb-4">
                {group.title}
              </h3>
              <ul className="space-y-2 mb-6">
                {group.skills.map((skill) => (
                  <li key={skill} className="t-body">
                    {skill}
                  </li>
                ))}
              </ul>
              <p className="t-meta border-t border-border pt-4">
                {group.proof}
              </p>
            </div>
          ))}
        </div>
      </section>
    </SectionStage>
  )
}
