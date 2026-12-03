"use client";

import { useState, useEffect, useRef } from "react";
import { useReadingDepth } from "./ReadingDepthProvider";
import { CURRENT_ROLE } from "@/lib/current-role";

interface TimelineEventLink {
  label: string;
  url: string;
}

interface TimelineEvent {
  date: string;
  title: string;
  company: string;
  location: string;
  type: "work" | "achievement" | "education";
  description: string;
  highlights: string[];
  metrics?: string[];
  sources?: TimelineEventLink[];
}

interface CareerTimelineProps {
  isLight: boolean;
}

export default function CareerTimeline({ isLight }: CareerTimelineProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<number | null>(null);
  const [showFullTimeline, setShowFullTimeline] = useState(false);
  const timelineRef = useRef<HTMLDivElement>(null);
  const { depth } = useReadingDepth();
  const showSummary = depth !== "skim";
  const autoExpandDeep = depth === "deep";
  const isSkim = depth === "skim";

  const events: TimelineEvent[] = [
    {
      ...CURRENT_ROLE,
      type: "work",
    },
    {
      date: "Jan - Apr 2026",
      title: "Volunteer Mentor",
      company: "Mass Fintech Hub",
      location: "Massachusetts / Bentley University",
      type: "achievement",
      description: "Volunteer leadership role mentoring 3 students from New England universities through the Mass Fintech Hub Mentoring Program. Joined the cohort onsite at the Bentley University Blockchain Bootcamp in April 2026.",
      highlights: [
        "Mentoring 3 students in fintech, AI, and operations infrastructure careers",
        "Attended Bentley University Blockchain Bootcamp with the MFTH cohort (Apr 2026)",
        "Bi-monthly 1:1 sessions sharing real-world experience and professional guidance",
        "Supporting Massachusetts' mission to become the fintech capital of the world",
        "Contributing to the talent pipeline across 20+ New England universities",
      ],
      metrics: ["3 Mentees", "Bentley Bootcamp", "Volunteer Leadership"],
    },
    {
      date: "Mar 2026",
      title: "Blockchain & Web3 Community",
      company: "Detroit Blockchain Collective",
      location: "Detroit, MI",
      type: "achievement",
      description: "Plugged into Detroit's blockchain ecosystem during networking travels. Three back-to-back events covering protocol fundamentals, real-world asset tokenization, and Web3 builder community.",
      highlights: [
        "Blockchain 101 at Wayne State University: protocol fundamentals refresher",
        "RWA On Chain: real-world asset tokenization landscape and operator perspectives",
        "Web3 Builders Mixer at Atwater Brewery: builder community and infrastructure plays",
        "Cross-pollinating blockchain context into AI partnership and cognitive equity work",
      ],
      metrics: ["3 Events", "Detroit"],
    },
    {
      date: "Sep 29, 2026",
      title: "Co-author, Accepted Workshop Poster",
      company: "NeurIPS 2026 · LP4FM Workshop",
      location: "Submission #114 · Sydney (Dec 12, 2026)",
      type: "achievement",
      description: "Can Prompting Reliably Close the Sentence-Length Dispersion Gap? Co-authored with Vittoria Lanzo and accepted as a poster at the NeurIPS 2026 LP4FM workshop. Scheduled for presentation in Sydney on December 12, 2026.",
      highlights: [
        "Decision: Accept (Poster), received September 29, 2026",
        "Co-authored with Vittoria Lanzo; scheduled poster session at ICC Sydney on December 12, 2026",
        "Evaluates 27,000 generations across 9 frontier model families and 5 prompting modes",
        "Contributed research tooling, experiment infrastructure, data workflows, interactive Rhythm Lab, and reproducibility checks",
      ],
      metrics: ["Co-author", "Accepted Poster", "LP4FM Workshop"],
      sources: [
        { label: "OpenReview submission", url: "https://openreview.net/forum?id=1E20ig92Zi" },
        { label: "Research site & Rhythm Lab", url: "https://burstiness-research.metaventionsai.com" },
        { label: "Code & artifacts (GitHub)", url: "https://github.com/burstiness-engine/sentence-length-dispersion" },
        { label: "LP4FM workshop context", url: "https://lp4fm.github.io/" },
      ],
    },
    {
      date: "Jun - Nov 2026",
      title: "Toronto AI, GTM & Builder Ecosystem",
      company: "35+ Confirmed 2026 Toronto Events",
      location: "Toronto, ON",
      type: "achievement",
      description: "Embedded in Toronto's AI engineering, security, founder, and Web3 ecosystems after relocating home base to Toronto in mid-2026, spanning major conferences, hackathons, and technical meetups.",
      highlights: [
        "Google Cloud Agents for Impact Hackathon (The Opera House, Oct 2026) and Swarm Alignment Hackathon at Trajectory Labs (Nov 2026)",
        "The Hinton Lectures 2026, Toronto Agentics Foundation (OneEleven), and Toronto Physical AI Workshop (Nebius x Voxel51 at U of T)",
        "AWS Summit Toronto (Jun 2026), SecTor 2026 (Oct 2026), and The GTM Garage at MaRS Waterfront (Oct 2026)",
        "Canada Crypto Week & 2026 Blockchain Futurist Conference (Jul 2026), including Agentic Day Canada and The Cayman-Canada Summit",
        "DMZ & Black Founders Network: Black Innovation Summit 2026, BFN Demo Day, and Tech & Tax Canadian Innovation",
      ],
      metrics: ["35+ Toronto Events", "AI Hackathons", "Conferences"],
    },
    {
      date: "Apr & Aug 2026",
      title: "Participant, Partnership Leaders Catalyst Summit",
      company: "Partnership Leaders, Toronto & NYC",
      location: "Toronto & Brooklyn, NYC",
      type: "achievement",
      description: "Attended Partnership Leaders Catalyst Summit in Toronto (Apr 7, 2026) and Brooklyn, NYC (Aug 25-26, 2026), followed by the Healthcare Family Office Leadership in AI Innovation forum in Southampton.",
      highlights: [
        "Joined roundtables on AI partnerships, partner ops tooling, and enterprise adoption across Toronto and NYC",
        "Networked with partner ops leaders, ecosystem vendors, and AI founders across both summits",
        "Exchanged insights on multi-agent workflows and GTM operations infrastructure",
        "Direct field input feeding into the Partnership Graph concept demo",
      ],
      metrics: ["Participant", "Toronto & NYC", "Apr & Aug 2026"],
    },
    {
      date: "Nov 2025 - Present",
      title: "Founder",
      company: "Metaventions AI",
      location: "Remote",
      type: "work",
      description: "Run an independent build practice alongside the EZRA role. Specify systems, direct AI coding tools, and review, test and deploy their output for knowledge retrieval and operational workflows.",
      highlights: [
        "ResearchGravity: capture research sources, sessions and findings for retrieval",
        "Universal Cognitive Wallet: connect context across AI tools and workflows",
        "CareerCoach: explore AI-assisted career and role-comparison workflows",
        "SBC Inspector: configuration validation through AI-assisted implementation",
      ],
      metrics: ["AI-Assisted Builds", "Knowledge Systems", "Concurrent Practice"],
    },
    {
      date: "May 2023 - Nov 2025",
      title: "Senior Partner Systems & Operations Lead",
      company: "Contentsquare",
      location: "Paris / Remote",
      type: "work",
      description: "Title of record: Sr. Partner Systems and Operations Specialist. Ran systems administration, deal registration, reporting and enablement on a three-person alliance team. Contributed operations work to the marketplace program that reached $30M+ in revenue over 30 months.",
      highlights: [
        "Processed 2,500+ deal registrations at a 97% approval rate",
        "$800M+ in shared pipeline TCV co-registered with AWS and Microsoft, not personally generated revenue",
        "Integrated partner-program workflows into the cloud-alliance side of OneCRM",
        "Administered CRM access for up to 400 enabled sellers; created materials cascaded by sales and partner leaders",
        "Built Salesforce reports and led renewal planning for three partner systems, coordinating with procurement and legal",
      ],
      metrics: ["$800M+ Shared TCV", "97% Reg. Approval", "Partner Systems"],
    },
    {
      date: "Jun 2020 - May 2023",
      title: "Product Operations Specialist",
      company: "Rocket Mortgage Canada",
      location: "Windsor, ON",
      type: "work",
      description: "Supported sales, product and operations through Salesforce administration, reporting, product rollouts and quality workflows for a 45-agent operation. This was one continuous tenure through Edison Financial's rebrand to Rocket Mortgage Canada.",
      highlights: [
        "Supported the CRO with Salesforce data and sales reporting",
        "Built quality-control and evaluation workflows supporting a 45-agent operation",
        "Produced funnel and escalation analysis and maintained deal-quality reporting",
        "Coordinated Salesforce-to-Outlook rollout, permission sets and team onboarding",
        "Communicated production changes and worked across sales, product and operations",
      ],
      metrics: ["Salesforce", "Quality Workflows", "Product Rollouts"],
    },
    {
      date: "Mar 2019 - Mar 2022",
      title: "Founding Director",
      company: "Up2Youth",
      location: "Windsor, ON",
      type: "work",
      description: "Founded a youth-development program from idea stage, awarded $255,000 over 36 months by the Government of Ontario's Youth Opportunities Fund (Youth Innovations stream) administered via United Way/Centraide Windsor-Essex County. Served Black youth ages 15 to 19 across Essex, Kent, and Lambton counties through weekly mentoring, individualized tutoring, wellness checks, and post-secondary access pathways.",
      highlights: [
        "Founded the program from concept stage with a grant awarded over 36 months",
        "Led program design, operations, grant compliance and impact reporting, partner cultivation, community recruitment and mentor-team coordination",
        "Served Black youth ages 15 to 19 across Essex, Kent, and Lambton counties (3-county catchment)",
        "$255,000 Government of Ontario Youth Opportunities Fund grant, Youth Innovations stream",
        "Public grant record at otf.ca/grants-awarded/5551, verifiable on the Ontario Trillium Foundation's grant database",
      ],
      metrics: ["$255K Grant", "36 Months", "3 Counties", "OTF / United Way"],
      sources: [
        { label: "Public OTF grant record", url: "https://otf.ca/grants-awarded/5551" },
        { label: "Up2Youth Windsor on Instagram", url: "https://www.instagram.com/up2youthwindsor/" },
      ],
    },
  ];

  // Intersection observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (timelineRef.current) {
      observer.observe(timelineRef.current);
    }

    return () => {
      if (timelineRef.current) {
        observer.unobserve(timelineRef.current);
      }
    };
  }, []);

  const getEventIcon = (type: string) => {
    switch (type) {
      case "work":
        return "💼";
      case "achievement":
        return "🏆";
      case "education":
        return "🎓";
      default:
        return "📍";
    }
  };

  return (
    <section
      ref={timelineRef}
      id="timeline"
      className={`${isSkim ? 'py-10' : 'py-20'} px-6 ${isLight ? 'bg-white' : 'bg-[#0a0a0a]'}`}
    >
      <div className="max-w-5xl mx-auto">
        <div className={`text-center ${isSkim ? 'mb-4' : 'mb-12'}`}>
          {!isSkim && (
            <span
              className={`inline-block text-[11px] font-semibold uppercase tracking-[0.2em] mb-4 ${
                isLight ? "text-[#6366f1]/80" : "text-[#818cf8]"
              }`}
            >
              Career Journey
            </span>
          )}

          <h2
            className={`text-3xl md:text-4xl font-bold tracking-tight ${isSkim ? '' : 'mb-3'} ${
              isLight ? "text-gray-900" : "text-white"
            }`}
          >
            Revenue systems. Practical AI.
          </h2>
          {showSummary && (
            <p
              className={`mt-3 max-w-2xl mx-auto text-[15px] leading-relaxed ${
                isLight ? "text-gray-600" : "text-[#a3a3a3]"
              }`}
            >
              Experience across revenue technology, partner systems, product operations and independent AI-assisted builds.
            </p>
          )}
        </div>

        <div className="relative">
          {/* Timeline line */}
          <div
            className={`absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 ${
              isLight ? 'bg-gradient-to-b from-blue-200 to-purple-200' : 'bg-gradient-to-b from-[#6366f1] to-[#8b5cf6]'
            }`}
            style={{
              height: isVisible ? '100%' : '0%',
              transition: 'height 1.5s ease-out',
            }}
          />

          {/* Events */}
          <div className={isSkim ? "space-y-2" : "space-y-6 md:space-y-12"}>
            {(showFullTimeline || autoExpandDeep ? events : events.slice(0, 4)).map((event, index) => {
              const isExpanded = autoExpandDeep || selectedEvent === index;
              const isLeft = index % 2 === 0;

              return (
                <div
                  key={index}
                  className={`relative ${isLeft ? 'md:pr-1/2' : 'md:pl-1/2'}`}
                  style={{
                    animation: isVisible ? `fadeInUp 0.6s ease-out ${index * 0.15}s forwards` : 'none',
                    opacity: isVisible ? 1 : 0,
                  }}
                >
                  <div className={`md:flex ${isLeft ? 'md:justify-end' : 'md:justify-start'}`}>
                    <div
                      className={`ml-16 md:ml-0 md:w-5/12 cursor-pointer transition-all ${
                        isExpanded ? 'scale-[1.02]' : ''
                      }`}
                      onClick={() => setSelectedEvent(isExpanded ? null : index)}
                    >
                      <div
                        className={`${isSkim ? 'p-3' : 'p-6'} rounded-xl border-2 transition-all ${
                          isLight
                            ? `bg-white border-gray-200 shadow-md ${isExpanded ? 'shadow-xl border-[#6366f1]' : 'hover:shadow-lg'}`
                            : `bg-[#0f0f1f] border-[#262626] shadow-lg ${isExpanded ? 'shadow-2xl border-[#6366f1]' : 'hover:border-[#6366f1]/50'}`
                        }`}
                      >
                        {/* Header */}
                        <div className={`flex items-start justify-between ${isSkim ? 'mb-0' : 'mb-3'}`}>
                          <div className="flex items-center gap-2">
                            <span className={isSkim ? "text-base" : "text-2xl"}>{getEventIcon(event.type)}</span>
                            <div>
                              <h3 className={`${isSkim ? 'text-sm' : 'text-lg'} font-bold leading-tight`}>{event.title}</h3>
                              <p className={`${isSkim ? 'text-xs' : 'text-sm'} text-[#6366f1] font-semibold`}>{event.company}</p>
                            </div>
                          </div>
                        </div>

                        {!isSkim && (
                          <div className={`text-sm ${showSummary ? 'mb-2' : ''} ${isLight ? 'text-gray-600' : 'text-[#a3a3a3]'}`}>
                            {event.date} • {event.location}
                          </div>
                        )}

                        {showSummary && (
                          <>
                            <p className={`text-sm mb-3 ${isLight ? 'text-gray-700' : 'text-[#ededed]'}`}>
                              {event.description}
                            </p>

                            {/* Metrics badges */}
                            {event.metrics && event.metrics.length > 0 && (
                              <div className="flex flex-wrap gap-2 mb-3">
                                {event.metrics.map((metric, i) => (
                                  <span
                                    key={i}
                                    className={`text-xs px-3 py-1 rounded-full font-semibold ${
                                      isLight
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'bg-[#6366f1]/10 text-[#6366f1]'
                                    }`}
                                  >
                                    {metric}
                                  </span>
                                ))}
                              </div>
                            )}
                          </>
                        )}

                        {/* Expandable highlights */}
                        {isExpanded && (
                          <div className={`mt-4 pt-4 border-t ${isLight ? 'border-gray-200' : 'border-[#262626]'}`}>
                            <h4 className={`text-sm font-semibold mb-2 ${isLight ? 'text-gray-700' : 'text-[#ededed]'}`}>
                              Key Highlights:
                            </h4>
                            <ul className={`space-y-1 text-sm ${isLight ? 'text-gray-600' : 'text-[#a3a3a3]'}`}>
                              {event.highlights.map((highlight, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-[#6366f1] mt-1">•</span>
                                  <span>{highlight}</span>
                                </li>
                              ))}
                            </ul>

                            {event.sources && event.sources.length > 0 && (
                              <div className="mt-4 pt-4 border-t border-dashed">
                                <h4 className={`text-xs font-semibold uppercase tracking-wide mb-2 ${isLight ? 'text-gray-500' : 'text-[#737373]'}`}>
                                  Verifiable sources:
                                </h4>
                                <ul className="space-y-1 text-sm">
                                  {event.sources.map((source, i) => (
                                    <li key={i} className="flex items-start gap-2">
                                      <span className="text-[#6366f1] mt-1">↗</span>
                                      <a
                                        href={source.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className={`underline decoration-dotted underline-offset-4 transition-colors ${
                                          isLight
                                            ? 'text-[#6366f1] hover:text-[#4f46e5]'
                                            : 'text-[#818cf8] hover:text-[#a5b4fc]'
                                        }`}
                                      >
                                        {source.label}
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Expand indicator — hidden when global deep mode auto-expands */}
                        {!autoExpandDeep && showSummary && (
                          <button
                            className={`mt-2 text-xs font-semibold ${isLight ? 'text-gray-500' : 'text-[#737373]'} hover:text-[#6366f1] transition-colors`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEvent(isExpanded ? null : index);
                            }}
                          >
                            {isExpanded ? '▲ Show less' : '▼ Show more'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Timeline dot */}
                  <div
                    className={`absolute left-8 md:left-1/2 top-6 transform -translate-x-1/2 w-4 h-4 rounded-full border-4 ${
                      isLight ? 'bg-white border-[#6366f1]' : 'bg-[#0a0a0a] border-[#6366f1]'
                    } ${isExpanded ? 'scale-150' : ''} transition-transform`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {!autoExpandDeep && events.length > 4 && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => setShowFullTimeline(!showFullTimeline)}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg border font-medium transition-colors ${
                isLight
                  ? 'border-indigo-300 text-indigo-700 hover:bg-indigo-50'
                  : 'border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10'
              }`}
              aria-expanded={showFullTimeline}
            >
              {showFullTimeline
                ? 'Show recent only'
                : `Show full timeline (${events.length - 4} more)`}
              <svg
                className={`w-4 h-4 transition-transform ${showFullTimeline ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
