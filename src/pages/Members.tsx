import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Fingerprint,
  GitBranch,
  Globe,
  Linkedin,
  Mail,
  Newspaper,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { TrackBadge } from '../components/ui/StatusBadge';
import { LAB_MEMBERS } from '../data/members';
import type { LabMember, MemberGroup } from '../types';

const MEMBER_GROUPS: MemberGroup[] = [
  'Lab Lead & Faculty Advisor',
  'Bachelor Student Researchers (BiUH)',
];

function MemberCard({ member, featured = false }: { member: LabMember; featured?: boolean }) {
  return (
    <article
      className={`flex flex-col justify-between rounded-xl border border-rule bg-paper-elevated p-6 shadow-editorial transition hover:border-rule-strong ${featured ? 'lg:flex-row lg:items-center lg:gap-8' : ''
        }`}
    >
      <div className={featured ? 'flex-1' : ''}>
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-blue-500/30 bg-blue-600/10 font-mono text-sm font-bold text-blue-700 dark:text-blue-300">
            {member.initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-serif text-xl font-bold text-ink">{member.name}</h3>
              <span className="rounded border border-rule bg-paper-subtle px-2 py-0.5 font-mono text-[10.5px] text-ink-muted">
                {member.cohort}
              </span>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-accent">{member.roleTitle}</p>
            <p className="mt-0.5 text-xs text-ink-faint">{member.academicBackground}</p>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink-muted">{member.bio}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {member.tracks.map((track) => (
            <TrackBadge key={track} track={track} />
          ))}
        </div>
      </div>

      <div
        className={`mt-5 flex flex-col justify-between gap-3 border-t border-rule pt-4 ${featured ? 'lg:mt-0 lg:w-72 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0' : ''
          }`}
      >
        {member.activeProject ? (
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                Current Research Focus
              </span>
              {member.researchStatus && !featured && (
                <span className="rounded bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-amber-800 dark:text-amber-300">
                  WIP
                </span>
              )}
            </div>
            <Link
              to={member.activeProject.href}
              className="mt-1.5 flex items-center justify-between gap-1.5 rounded-lg border border-rule bg-paper-subtle/70 px-3 py-2 text-xs font-medium text-ink transition hover:border-accent hover:text-accent"
            >
              <span className="line-clamp-2">{member.activeProject.title}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            Contact &amp; Profiles
          </span>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {member.links.website && (
            <a
              href={member.links.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-rule px-2.5 py-1 font-mono text-[11px] text-ink-muted transition hover:border-rule-strong hover:text-ink"
              title="Personal Website"
            >
              <Globe className="h-3 w-3" />
              Website
            </a>
          )}
          {member.links.github && (
            <a
              href={member.links.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-rule px-2.5 py-1 font-mono text-[11px] text-ink-muted transition hover:border-rule-strong hover:text-ink"
              title="GitHub"
            >
              <GitBranch className="h-3 w-3" />
              GitHub
            </a>
          )}
          {member.links.linkedin && (
            <a
              href={member.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-rule px-2.5 py-1 font-mono text-[11px] text-ink-muted transition hover:border-rule-strong hover:text-ink"
              title="LinkedIn"
            >
              <Linkedin className="h-3 w-3" />
              LinkedIn
            </a>
          )}
          {member.links.substack && (
            <a
              href={member.links.substack}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-rule px-2.5 py-1 font-mono text-[11px] text-ink-muted transition hover:border-rule-strong hover:text-ink"
              title="Substack"
            >
              <Newspaper className="h-3 w-3" />
              Substack
            </a>
          )}
          {member.links.email && (
            <a
              href={member.links.email}
              className="inline-flex items-center gap-1.5 rounded-md border border-rule px-2.5 py-1 font-mono text-[11px] text-ink-muted transition hover:border-rule-strong hover:text-ink"
              title="Email"
            >
              <Mail className="h-3 w-3" />
              Email
            </a>
          )}
          {member.links.scholar && (
            <a
              href={member.links.scholar}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-rule px-2.5 py-1 font-mono text-[11px] text-ink-muted transition hover:border-rule-strong hover:text-ink"
              title="Google Scholar"
            >
              <BookOpen className="h-3 w-3" />
              Scholar
            </a>
          )}
          {member.links.orcid && (
            <a
              href={member.links.orcid}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-rule px-2.5 py-1 font-mono text-[11px] text-ink-muted transition hover:border-rule-strong hover:text-ink"
              title="ORCID"
            >
              <Fingerprint className="h-3 w-3" />
              ORCID
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Members() {
  return (
    <div>
      <PageHeader
        eyebrow="Faculty & Student Researchers"
        title="The Nexus Team"
        description="Meet the BiUH Bachelor researchers collaborating on quantitative research across economics, data science, and AI."
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 pt-10 sm:px-6 lg:px-8">
        {MEMBER_GROUPS.map((groupName) => {
          const groupMembers = LAB_MEMBERS.filter((m) => m.group === groupName);
          const isLeadGroup = groupName === 'Lab Lead & Faculty Advisor';

          return (
            <section key={groupName}>
              <div className="mb-4 flex items-center justify-between border-b border-rule pb-2.5">
                <h2 className="font-serif text-2xl font-bold text-ink">{groupName}</h2>
                <span className="font-mono text-xs text-ink-faint">
                  {groupMembers.length} {groupMembers.length === 1 ? 'Lead' : 'Bachelor Researchers'}
                </span>
              </div>

              <div className={isLeadGroup ? 'space-y-4' : 'grid gap-6 md:grid-cols-2'}>
                {groupMembers.map((member) => (
                  <MemberCard key={member.id} member={member} featured={isLeadGroup} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
