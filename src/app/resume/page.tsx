// src/app/resume/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import {
  featuredProjects,
  consultingOffers,
  experiences,
  capabilityGroups,
} from "@/data/portfolio";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume of Nihil Pal: Lead Software Engineer & AI Systems Architect with 9+ years of experience.",
};

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-[11px] uppercase tracking-widest font-mono font-semibold text-zinc-500 border-b border-zinc-200 pb-1.5 mb-4 break-after-avoid">
    {children}
  </h2>
);

const displayUrl = (link: string) =>
  link.startsWith("/")
    ? `nihilpal.in${link}`
    : link.replace(/^https?:\/\//, "");

export default function ResumePage() {
  return (
    <div className="pt-24 pb-16 px-4 print:p-0">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6 print:hidden">
          <Link
            href="/"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700"
          >
            ← Back to Portfolio
          </Link>
          <PrintButton />
        </div>

        <article className="bg-white border border-zinc-200 rounded-xl shadow-xs p-8 sm:p-12 text-zinc-800 print:border-0 print:shadow-none print:rounded-none print:p-0">
          <header className="pb-5 mb-6 border-b border-zinc-300">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-950">
              Nihil Pal
            </h1>
            <p className="text-sm font-medium text-zinc-600 mt-1">
              Lead Software Engineer & AI Systems Architect
            </p>
            <p className="text-[11px] font-mono text-zinc-500 mt-3 flex flex-wrap gap-x-4 gap-y-1">
              <span>Bengaluru, India</span>
              <span>nihilpal@gmail.com</span>
              <span>linkedin.com/in/nihil-pal</span>
              <span>github.com/iamnikhilpal</span>
              <span>nihilpal.in</span>
            </p>
          </header>

          <section className="mb-7">
            <SectionTitle>Summary</SectionTitle>
            <p className="text-xs leading-relaxed text-zinc-700">
              9+ years building end-to-end web & standalone applications,
              scalable database & multi-cloud architectures, and production
              AI/ML systems. Currently leading the core subscription billing and
              invoicing pipeline for Dell Technologies, and available for
              consulting sprints, architecture audits, and technical leadership.
            </p>
          </section>

          <section className="mb-7">
            <SectionTitle>Professional Experience</SectionTitle>
            <div className="space-y-5">
              {experiences.map((exp) => (
                <div key={exp.company} className="break-inside-avoid">
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
                    <h3 className="text-sm font-bold text-zinc-950">
                      {exp.role}
                      <span className="font-medium text-zinc-600">
                        {" "}
                        · {exp.company}
                      </span>
                    </h3>
                    <p className="text-[11px] font-mono text-zinc-500">
                      {exp.duration} · {exp.location}
                    </p>
                  </div>
                  <ul className="mt-2 space-y-1.5 list-disc pl-4 marker:text-zinc-400">
                    {exp.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="text-xs leading-relaxed text-zinc-700"
                      >
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-7 break-inside-avoid">
            <SectionTitle>Selected Systems & Consulting</SectionTitle>

            <h3 className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2 break-after-avoid">
              Systems
            </h3>
            <div className="space-y-3 mb-5">
              {[...featuredProjects]
                .sort((a, b) => Number(b.type === "live") - Number(a.type === "live"))
                .map((project) => (
                  <div key={project.title} className="break-inside-avoid">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5">
                      <h4 className="text-xs font-bold text-zinc-950">
                        {project.title}
                        <span className="font-medium text-zinc-600">
                          {" "}
                          · {project.subtitle}
                        </span>
                      </h4>
                      <p className="text-[11px] font-mono text-zinc-500">
                        {displayUrl(project.link)}
                      </p>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-700">
                      {project.description}
                    </p>
                    <p className="mt-0.5 text-[11px] font-mono text-zinc-500">
                      {project.techStack.join(" · ")}
                    </p>
                  </div>
                ))}
            </div>

            <h3 className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2 break-after-avoid">
              Consulting
            </h3>
            <ul className="space-y-1 break-inside-avoid">
              {consultingOffers.map((offer) => (
                <li
                  key={offer.title}
                  className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 text-xs"
                >
                  <span className="font-bold text-zinc-950">{offer.title}</span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    {offer.engagement}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="break-inside-avoid">
            <SectionTitle>Core Competencies</SectionTitle>
            <dl className="space-y-1.5">
              {capabilityGroups.map((group) => (
                <div
                  key={group.title}
                  className="grid sm:grid-cols-[13rem_1fr] gap-x-4 text-xs leading-relaxed"
                >
                  <dt className="font-semibold text-zinc-900">{group.title}</dt>
                  <dd className="text-zinc-700">{group.items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
          </section>
        </article>
      </div>
    </div>
  );
}
