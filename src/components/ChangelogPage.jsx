import PublicPageLayout, { BackButton } from './PublicPageLayout';
import { RELEASES, COLOR_MAP, DOT_MAP } from '../data/changelog';

export default function ChangelogPage() {
  return (
    <PublicPageLayout>
      <BackButton />

      {/* Page header */}
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-fg">Changelog</h1>
        <p className="mt-2 text-sm text-fg-muted">
          A running log of every update shipped to FlowDesk.
        </p>
      </div>

      {/* Timeline */}
      <div className="relative">
        <div className="absolute left-[7px] top-2 bottom-0 w-px bg-line" aria-hidden="true" />
        <div>
          {RELEASES.map((release, idx) => (
            <div key={release.version} className={`relative pl-8 ${idx > 0 ? 'pt-12 mt-12 border-t border-line' : ''}`}>
              <div className={`absolute left-0 w-3.5 h-3.5 rounded-full bg-accent-500 ring-4 ring-app ${idx > 0 ? 'top-[49px]' : 'top-1.5'}`} aria-hidden="true" />
              <div className="flex flex-wrap items-baseline gap-2.5 mb-1">
                <span className="text-xl font-bold text-fg">v{release.version}</span>
                <span className="max-w-full break-words px-2 py-0.5 rounded-full text-xs font-semibold bg-accent-500/10 text-accent-fg border border-accent-500/20">
                  {release.label}
                </span>
              </div>
              <p className="text-xs text-fg-subtle mb-3">{release.date}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">{release.description}</p>
              <div className="space-y-6">
                {release.sections.map((section) => (
                  <div key={section.title}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${COLOR_MAP[section.color]}`}>
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_MAP[section.color]}`} aria-hidden="true" />
                        {section.title}
                      </span>
                    </div>
                    <ul className="space-y-1.5 pl-1">
                      {section.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-gray-400">
                          <svg className="w-3.5 h-3.5 mt-0.5 shrink-0 text-accent-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="min-w-0 break-words">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </PublicPageLayout>
  );
}
