import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/config/siteConfig';
import { usePortfolioStore } from '../state/usePortfolioStore';

interface AboutOverlayProps {
  reducedMotion: boolean;
  onClose: () => void;
}

const ABOUT_STACK_GROUPS = [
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
 * Editorial About Overlay ("ABOUT" trigger from Courtyard HUD):
 * No cards/boxes — typography directly over slowly orbiting dark courtyard.
 */
export function AboutOverlay({ reducedMotion, onClose }: AboutOverlayProps) {
  const stage = usePortfolioStore((s) => s.stage);
  const isOpen = stage === 'about';
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setEntered(false);
      return;
    }
    if (reducedMotion) {
      setEntered(true);
      return;
    }
    const id = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(id);
  }, [isOpen, reducedMotion]);

  if (!isOpen) {
    return null;
  }

  const { githubUrl, linkedinUrl } = SITE_CONFIG.links;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="About Kota Jaswanth"
      className={`fixed inset-0 z-30 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
        reducedMotion ? '' : 'transition-opacity duration-400 ease-out'
      }`}
      style={{ opacity: entered ? 1 : 0 }}
    >
      {/* Left-to-right subtle gradient scrim (max 55% opacity), even scrim on narrow mobile */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 hidden md:block"
        style={{
          background:
            'linear-gradient(90deg, rgba(5, 6, 8, 0.55) 0%, rgba(5, 6, 8, 0.46) 40%, rgba(5, 6, 8, 0.14) 72%, rgba(5, 6, 8, 0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#050608]/52 md:hidden"
      />

      <div className="relative z-10 flex min-h-dvh w-full items-start px-5 py-10 md:items-center md:px-7 md:py-16 lg:px-14">
        <div className="w-full max-w-[490px]">
          <button
            type="button"
            onClick={onClose}
            className="mb-4 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-1.5 bg-transparent pr-3 text-[#9AA0AA] transition-colors duration-200 hover:text-white focus-visible:outline-1 focus-visible:outline-white md:mb-6"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
            }}
          >
            ← BACK
          </button>

          <div
            className="text-[#8B929E]"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
            }}
          >
            [ ABOUT ]
          </div>

          <h1
            className="mt-3 font-light text-[#E8EAEE]"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(32px, 4vw, 48px)',
              fontWeight: 300,
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
            }}
          >
            The mind behind the machine.
          </h1>

          <p className="mt-4 text-[15px] leading-[1.6] text-[#9AA0AA]">
            Computer Science and Engineering undergraduate at Vishnu Institute of
            Technology with a 9.2/10 CGPA and Core Java internship experience. I
            build across Flutter application development, AI-enabled full-stack
            learning and interactive JavaScript applications, and I am seeking a
            software engineering internship where I can contribute programming,
            problem-solving, application development and testing skills.
          </p>

          <dl
            className="mt-7 space-y-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
            }}
          >
            <div className="leading-relaxed">
              <dt className="mr-2.5 inline text-[#8B929E]">EDUCATION:</dt>
              <dd className="inline text-[#E8EAEE]">
                B.Tech, Computer Science and Engineering · Vishnu Institute of
                Technology, Bhimavaram · 2024-2028 · CGPA 9.2/10
              </dd>
            </div>

            <div className="leading-relaxed">
              <dt className="mr-2.5 inline text-[#8B929E]">EXPERIENCE:</dt>
              <dd className="inline text-[#E8EAEE]">
                Java Development Intern · ShadowFox · February 2026. Developed a
                console-based calculator and a contact management system using
                Core Java, applying Java fundamentals to application logic and
                contact-management functionality.
              </dd>
            </div>

            <div className="pt-1">
              <dt className="text-[#8B929E]">STACK:</dt>
              <dd className="mt-2.5 space-y-2.5">
                {ABOUT_STACK_GROUPS.map((group) => (
                  <div key={group.label}>
                    <div className="mb-1.5 text-[#8B929E]">{group.label}</div>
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
              </dd>
            </div>

            {githubUrl || linkedinUrl ? (
              <div className="pt-1">
                <dt className="text-[#8B929E]">LINKS:</dt>
                <dd className="mt-2 flex flex-wrap gap-3">
                  {githubUrl ? (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center border border-white/25 px-3.5 text-[#E8EAEE] transition-colors duration-200 hover:border-white hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                    >
                      GITHUB ↗
                    </a>
                  ) : null}
                  {linkedinUrl ? (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center border border-white/25 px-3.5 text-[#E8EAEE] transition-colors duration-200 hover:border-white hover:text-white focus-visible:outline-1 focus-visible:outline-white"
                    >
                      LINKEDIN ↗
                    </a>
                  ) : null}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      </div>
    </div>
  );
}
