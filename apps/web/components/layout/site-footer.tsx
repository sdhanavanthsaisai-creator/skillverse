import Link from 'next/link';
import { Logo } from '@/components/ui/logo';

const GITHUB_URL = 'https://github.com/sdhanavanthsaisai-creator/skillverse';

const FOOTER_COLUMNS = [
  {
    title: 'Platform',
    links: [
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Game World', href: '/world' },
      { label: 'AI Career Assistant', href: '/assistant' },
      { label: 'Skill Roadmap', href: '/roadmap' },
    ],
  },
  {
    title: 'Learn',
    links: [
      { label: 'Python', href: '/#skills' },
      { label: 'JavaScript', href: '/#skills' },
      { label: 'Data Structures & Algorithms', href: '/#skills' },
      { label: 'AI & Machine Learning', href: '/#skills' },
    ],
  },
  {
    title: 'Project',
    links: [
      { label: 'About', href: '/#about' },
      { label: 'GitHub repository', href: GITHUB_URL },
      { label: 'Architecture docs', href: `${GITHUB_URL}/blob/main/docs/ARCHITECTURE.md` },
      { label: 'API contract', href: `${GITHUB_URL}/blob/main/docs/API_CONTRACT.md` },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-line/60 bg-bg/70 border-t">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_2fr] lg:px-8">
        <div className="space-y-4">
          <Logo />
          <p className="text-muted max-w-sm text-sm leading-relaxed">
            Career goals become personalized learning adventures. Learn real skills through
            AI-generated interactive games.
          </p>
          <p className="text-muted/80 text-xs">Built for learners who build.</p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title} className="space-y-3">
              <p className="label-caps">{column.title}</p>
              <ul className="space-y-2">
                {column.links.map((link) => {
                  const external = link.href.startsWith('http');
                  return (
                    <li key={link.label}>
                      {external ? (
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="text-muted hover:text-ink text-sm transition"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-muted hover:text-ink text-sm transition"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-line/60 border-t">
        <div className="text-muted mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} SkillVerse. All rights reserved.</p>
          <p>Learning paths for Python, Java, C, C++, JavaScript, SQL, DSA, AI/ML and more.</p>
        </div>
      </div>
    </footer>
  );
}
