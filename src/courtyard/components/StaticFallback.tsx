import { useCallback, useRef, useState } from 'react';
import { SITE_CONFIG } from '@/config/siteConfig';
import { COURTYARD_PROJECTS } from '../data/projectsMeta';

const STATIC_STACK_GROUPS = [
  {
    label: 'PROGRAMMING',
    items: ['Java', 'C', 'Python', 'Dart', 'JavaScript'],
  },
  {
    label: 'FRONTEND',
    items: ['HTML5', 'CSS3', 'React.js'],
  },
  {
    label: 'BACKEND',
    items: ['Node.js', 'Express.js'],
  },
  {
    label: 'MOBILE',
    items: ['Flutter', 'Riverpod', 'GoRouter'],
  },
  {
    label: 'DATABASES & CLOUD',
    items: ['SQL', 'MongoDB', 'MongoDB Atlas', 'Firebase', 'Cloud Firestore'],
  },
  {
    label: 'AI & LIBRARIES',
    items: ['Google Gemini API', 'Multer', 'pdf-parse', 'KaTeX'],
  },
] as const;

/**
 * Clean monochrome static dark fallback when WebGL is unavailable or permanently loses context.
 * Uses identical typography (Space Grotesk Light + JetBrains Mono) and verified portfolio content.
 */
export function StaticFallback() {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number>(0);

  const email = SITE_CONFIG.owner.email;
  const { githubUrl, linkedinUrl, resumeUrl } = SITE_CONFIG.links;

  const handleCopyEmail = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(email);
      }
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked silently
    }
  }, [email]);

  return (
    <div className="relative min-h-dvh w-full bg-[#050608] text-[#E8EAEE]">
      {/* Subtle static portal silhouette in deep background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-20"
      >
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="staticShaftGlow" cx="50%" cy="28%" r="55%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
              <stop offset="65%" stopColor="#050608" stopOpacity="0.02" />
              <stop offset="100%" stopColor="#050608" stopOpacity="1" />
            </radialGradient>
          </defs>
          <rect width="1200" height="800" fill="url(#staticShaftGlow)" />
          <rect
            x="490"
            y="220"
            width="220"
            height="320"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeDasharray="16 12"
            opacity="0.65"
          />
          {Array.from({ length: 9 }).map((_, idx) => (
            <line
              key={idx}
              x1={516 + idx * 21}
              y1="232"
              x2={516 + idx * 21}
              y2="528"
              stroke="#e8eaee"
              strokeWidth="2"
              opacity="0.35"
            />
          ))}
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-5 py-8 md:px-10 md:py-12">
        <a
          href="#static-projects"
          className="sr-only focus:not-sr-only focus:inline-flex focus:min-h-[44px] focus:items-center focus:border focus:border-white focus:bg-[#050608] focus:px-4 focus:text-white"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10.5px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
          }}
        >
          SKIP TO CONTENT
        </a>

        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div
              className="text-[#E8EAEE]"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '20px',
                fontWeight: 300,
                letterSpacing: '0.02em',
              }}
            >
              JASWANTH®
            </div>
            <div
              className="mt-1 text-[#8B929E]"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              COMPUTER SCIENCE UNDERGRADUATE
            </div>
          </div>

          <nav aria-label="Primary sections" className="flex items-center gap-4">
            <a
              href="#static-projects"
              className="inline-flex min-h-[44px] items-center px-2 text-[#9AA0AA] transition-colors hover:text-white"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              PROJECTS
            </a>
            <a
              href="#static-about"
              className="inline-flex min-h-[44px] items-center px-2 text-[#9AA0AA] transition-colors hover:text-white"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              ABOUT
            </a>
            <a
              href="#static-contact"
              className="inline-flex min-h-[44px] items-center px-2 text-[#9AA0AA] transition-colors hover:text-white"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              CONTACT
            </a>
          </nav>
        </header>

        <main>
          {/* Hero */}
          <section className="py-12 md:py-16">
            <h1
              className="font-light"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(34px, 4.5vw, 56px)',
                fontWeight: 300,
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
              }}
            >
              <span className="text-[#E8EAEE]">Beyond the code.</span>{' '}
              <span className="text-[#8B929E]">Into the unknown.</span>
            </h1>
            <p
              className="mt-4 text-[#8B929E]"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10.5px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              VISHNU INSTITUTE OF TECHNOLOGY, BHIMAVARAM · OPEN TO SOFTWARE ENGINEERING INTERNSHIPS
            </p>
          </section>

          {/* 4 Project Cards */}
          <section id="static-projects" className="border-t border-white/10 py-12">
            <div
              className="mb-8 text-[#8B929E]"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10.5px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              [ SELECTED WORKS ]
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {COURTYARD_PROJECTS.map((project) => {
                const links = SITE_CONFIG.projects[project.configKey];
                return (
                  <article
                    key={project.slug}
                    className="flex flex-col justify-between border border-white/12 bg-[#050608]/85 p-6"
                  >
                    <div>
                      <div
                        className="text-[#8B929E]"
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.12em',
                        }}
                      >
                        {project.code} / {project.indexName}
                      </div>
                      <div
                        className="mt-1 text-[#8B929E]"
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.1em',
                        }}
                      >
                        {project.tagline} · {project.role}
                      </div>
                      <h2
                        className="mt-3 text-[#E8EAEE]"
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '26px',
                          fontWeight: 300,
                          lineHeight: 1.12,
                          letterSpacing: '-0.02em',
                        }}
                      >
                        {project.headline}
                      </h2>
                      <p className="mt-3 text-[15px] leading-[1.58] text-[#9AA0AA]">
                        {project.body}
                      </p>
                      {project.note ? (
                        <p
                          className="mt-2.5 text-[#8B929E]"
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '10px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em',
                          }}
                        >
                          {project.note}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-6">
                      <ul
                        aria-label={`${project.indexName} technology stack`}
                        className="flex flex-wrap gap-1.5"
                      >
                        {project.stackChips.map((chip) => (
                          <li
                            key={chip}
                            className="border border-white/15 px-2.5 py-1 text-[#9AA0AA]"
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '10px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.1em',
                            }}
                          >
                            {chip}
                          </li>
                        ))}
                      </ul>

                      {links.liveUrl || links.githubUrl ? (
                        <div className="mt-4 flex flex-wrap gap-3">
                          {links.liveUrl ? (
                            <a
                              href={links.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center bg-white px-4 text-[#050608]"
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '10px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.12em',
                              }}
                            >
                              LIVE SITE ↗
                            </a>
                          ) : null}
                          {links.githubUrl ? (
                            <a
                              href={links.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center border border-white/25 px-4 text-[#E8EAEE] hover:border-white"
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '10px',
                                textTransform: 'uppercase',
                                letterSpacing: '0.12em',
                              }}
                            >
                              GITHUB ↗
                            </a>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* About Section */}
          <section id="static-about" className="border-t border-white/10 py-12">
            <div
              className="text-[#8B929E]"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10.5px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              [ ABOUT ]
            </div>
            <h2
              className="mt-3 text-[#E8EAEE]"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(28px, 3.6vw, 40px)',
                fontWeight: 300,
                lineHeight: 1.08,
                letterSpacing: '-0.02em',
              }}
            >
              The mind behind the machine.
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-[1.6] text-[#9AA0AA]">
              Computer Science and Engineering undergraduate at Vishnu Institute
              of Technology with a 9.2/10 CGPA and Core Java internship
              experience. I build across Flutter application development,
              AI-enabled full-stack learning and interactive JavaScript
              applications, and I am seeking a software engineering internship
              where I can contribute programming, problem-solving, application
              development and testing skills.
            </p>
            <dl
              className="mt-6 space-y-2.5"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10.5px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              <div>
                <dt className="mr-2.5 inline text-[#8B929E]">EDUCATION:</dt>
                <dd className="inline text-[#E8EAEE]">
                  B.Tech, Computer Science and Engineering · Vishnu Institute of
                  Technology, Bhimavaram · 2024-2028 · CGPA 9.2/10
                </dd>
              </div>
              <div>
                <dt className="mr-2.5 inline text-[#8B929E]">EXPERIENCE:</dt>
                <dd className="inline text-[#E8EAEE]">
                  Java Development Intern · ShadowFox · February 2026. Developed
                  a console-based calculator and a contact management system
                  using Core Java, applying Java fundamentals to application
                  logic and contact-management functionality.
                </dd>
              </div>
            </dl>
            <div className="mt-5 space-y-3">
              {STATIC_STACK_GROUPS.map((group) => (
                <div key={group.label}>
                  <div
                    className="mb-1.5 text-[#8B929E]"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    {group.label}
                  </div>
                  <ul
                    aria-label={`${group.label} stack`}
                    className="flex flex-wrap gap-1.5"
                  >
                    {group.items.map((tech) => (
                      <li
                        key={tech}
                        className="border border-white/15 px-2.5 py-1 text-[#9AA0AA]"
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '10px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.1em',
                        }}
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {githubUrl || linkedinUrl ? (
              <div className="mt-6 flex flex-wrap gap-3">
                {githubUrl ? (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center border border-white/25 px-3.5 text-[#E8EAEE] hover:border-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    GITHUB ↗
                  </a>
                ) : null}
                {linkedinUrl ? (
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center border border-white/25 px-3.5 text-[#E8EAEE] hover:border-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    LINKEDIN ↗
                  </a>
                ) : null}
              </div>
            ) : null}
          </section>

          {/* Contact Section */}
          <section id="static-contact" className="border-t border-white/10 py-12">
            <div
              className="inline-flex items-center gap-2 text-[#E8EAEE]"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.12em',
              }}
            >
              <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-white" />
              <span>OPEN TO SOFTWARE ENGINEERING INTERNSHIPS</span>
            </div>
            <h2
              className="mt-3"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(28px, 3.8vw, 44px)',
                fontWeight: 300,
                lineHeight: 1.06,
                letterSpacing: '-0.02em',
              }}
            >
              <span className="text-[#E8EAEE]">The next great thing</span>{' '}
              <span className="text-[#8B929E]">starts with a conversation.</span>
            </h2>

            <div className="mt-8 flex flex-wrap gap-8">
              <div className="space-y-2">
                <div
                  className="text-[#8B929E]"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.12em',
                  }}
                >
                  [ EMAIL ]
                </div>
                <div
                  className="text-[#E8EAEE]"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}
                >
                  {email}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    className="inline-flex min-h-[44px] cursor-pointer items-center bg-transparent text-[#9AA0AA] hover:text-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    {copied ? 'COPIED' : 'CLICK TO COPY'}
                  </button>
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex min-h-[44px] items-center border border-white/25 px-3 text-[#E8EAEE] hover:border-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    SEND EMAIL ↗
                  </a>
                </div>
              </div>

              {githubUrl ? (
                <div className="space-y-2">
                  <div
                    className="text-[#8B929E]"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    [ GITHUB ]
                  </div>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center border border-white/25 px-3 text-[#E8EAEE] hover:border-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    OPEN ↗
                  </a>
                </div>
              ) : null}

              {linkedinUrl ? (
                <div className="space-y-2">
                  <div
                    className="text-[#8B929E]"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    [ LINKEDIN ]
                  </div>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center border border-white/25 px-3 text-[#E8EAEE] hover:border-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    OPEN ↗
                  </a>
                </div>
              ) : null}

              {resumeUrl ? (
                <div className="space-y-2">
                  <div
                    className="text-[#8B929E]"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    [ RESUME ]
                  </div>
                  <a
                    href={resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center border border-white/25 px-3 text-[#E8EAEE] hover:border-white"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.12em',
                    }}
                  >
                    OPEN ↗
                  </a>
                </div>
              ) : null}
            </div>
          </section>
        </main>

        <footer
          className="border-t border-white/10 pt-6 text-[#8B929E]"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
          }}
        >
          BHIMAVARAM, ANDHRA PRADESH, INDIA
        </footer>
      </div>
    </div>
  );
}
