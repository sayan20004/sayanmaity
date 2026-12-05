import type { ProjectCategory } from "@/data/portfolio"

export type BlogCategory = ProjectCategory

export type BlogBlock =
  | {
      type: "heading"
      id: string
      text: string
    }
  | {
      type: "paragraph"
      text: string
    }
  | {
      type: "list"
      items: string[]
    }
  | {
      type: "code"
      language: string
      filename?: string
      code: string
    }
  | {
      type: "callout"
      title: string
      text: string
    }

export interface BlogKeyTakeaway {
  text: string
  sectionId: string
}

export type BlogPostStatus = "published" | "draft"

export interface BlogSeoMetadata {
  metaTitle: string
  metaDescription: string
  keywords: string[]
  ogTitle: string
  ogDescription: string
  ogImage: string
  canonicalUrl?: string
}

export interface BlogPost {
  id?: string
  slug: string
  index: string
  title: string
  excerpt: string
  category: BlogCategory
  publishedAt: string
  readingTime: string
  featured: boolean
  status: BlogPostStatus
  relatedProject: string
  tags: string[]
  keyTakeaways: BlogKeyTakeaway[]
  content: BlogBlock[]
  seo: BlogSeoMetadata
  createdAt?: string
  updatedAt?: string
}

/** Converts arbitrary text into a clean URL-safe slug. */
export function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** Estimates reading time from structured blog blocks. */
export function estimateReadingTime(blocks: BlogBlock[]): string {
  const words = blocks.reduce((total, block) => {
    switch (block.type) {
      case "heading":
      case "paragraph":
        return total + block.text.trim().split(/\s+/).filter(Boolean).length
      case "list":
        return (
          total +
          block.items.reduce(
            (sum, item) =>
              sum + item.trim().split(/\s+/).filter(Boolean).length,
            0
          )
        )
      case "code":
        return total + block.code.trim().split(/\s+/).filter(Boolean).length
      case "callout":
        return (
          total +
          `${block.title} ${block.text}`.trim().split(/\s+/).filter(Boolean)
            .length
        )
    }
  }, 0)

  const minutes = Math.max(1, Math.ceil(words / 180))
  return `${minutes} min read`
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const

/** Formats a YYYY-MM-DD date string deterministically without runtime Date state. */
export function formatBlogDate(isoDate: string): string {
  const [year, monthRaw, dayRaw] = isoDate.split("-")
  const monthIndex = Number(monthRaw) - 1
  const day = Number(dayRaw)
  const month = MONTH_NAMES[monthIndex]

  if (!year || !month || Number.isNaN(day)) {
    return isoDate
  }

  return `${month} ${day}, ${year}`
}

export const blogCategories = [
  "All",
  "Mobile & Real-Time",
  "Full-Stack & SaaS",
  "CMS & Web",
  "QA & Validation",
] as const

export const blogPosts: BlogPost[] = [
  {
    slug: "real-time-dispatch-socketio-ride-hailing",
    index: "01",
    title: "Designing Reliable Real-Time State Sync for Ride-Hailing Apps",
    excerpt:
      "How to pair Socket.IO events with REST state reconciliation so mobile clients never get stuck on stale booking or driver states across flaky networks.",
    category: "Mobile & Real-Time",
    publishedAt: "2026-11-12",
    readingTime: "6 min read",
    featured: true,
    status: "published",
    relatedProject: "Yatrayog / Cabkaro",
    tags: ["Socket.IO", "Real-Time Sync", "Mobile Apps", "REST APIs"],
    seo: {
      metaTitle: "Designing Reliable Real-Time State Sync for Ride-Hailing Apps",
      metaDescription:
        "How to pair Socket.IO events with REST state reconciliation so mobile ride-hailing clients never get stuck on stale booking states.",
      keywords: [
        "Socket.IO",
        "real-time state sync",
        "ride-hailing architecture",
        "mobile API integration",
        "WebSocket reconciliation",
      ],
      ogTitle: "Reliable Real-Time State Sync for Ride-Hailing Apps",
      ogDescription:
        "Pairing Socket.IO streams with monotonic state versions and REST snapshot reconciliation on mobile networks.",
      ogImage: "",
    },
    keyTakeaways: [
      {
        text: "Treat WebSocket events as state-change hints backed by an authoritative REST snapshot.",
        sectionId: "why-events-alone-drift",
      },
      {
        text: "Attach monotonic sequence versions to ride transitions so out-of-order packets cannot regress UI state.",
        sectionId: "versioned-ride-state-machine",
      },
      {
        text: "Separate disposable GPS streams from atomic ride lifecycle transitions and re-sync on reconnect.",
        sectionId: "separate-location-from-lifecycle",
      },
    ],
    content: [
      {
        type: "heading",
        id: "why-events-alone-drift",
        text: "Why fire-and-forget socket events drift on mobile",
      },
      {
        type: "paragraph",
        text: "In a ride-hailing flow, riders and drivers constantly move between LTE, 3G, and dead zones inside basements or flyovers. When a booking transitions from requested to accepted, arrived, and started, relying purely on transient Socket.IO broadcasts means a single missed event leaves one device looking at an outdated screen.",
      },
      {
        type: "paragraph",
        text: "Instead of treating the socket stream as the source of truth, a more resilient architecture pairs push notifications and Socket.IO updates with deterministic snapshot reconciliation whenever a client reconnects or receives an unexpected sequence number.",
      },
      {
        type: "heading",
        id: "versioned-ride-state-machine",
        text: "Enforcing a monotonic ride state machine",
      },
      {
        type: "paragraph",
        text: "Every trip should advance through an explicit state machine where each server update carries a monotonically increasing version number. Before applying an incoming payload, the mobile client compares the incoming version against its local trip state and discards stale packets.",
      },
      {
        type: "code",
        language: "ts",
        filename: "ride-reconciler.ts",
        code: `export type RideStatus =
  | "SEARCHING"
  | "DRIVER_ASSIGNED"
  | "DRIVER_ARRIVED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"

export interface RideSnapshot {
  rideId: string
  status: RideStatus
  version: number
  updatedAt: string
}

export function applyRideUpdate(
  current: RideSnapshot | null,
  incoming: RideSnapshot
): RideSnapshot {
  if (!current || current.rideId !== incoming.rideId) {
    return incoming
  }

  return incoming.version > current.version ? incoming : current
}`,
      },
      {
        type: "callout",
        title: "Production rule of thumb",
        text: "Whenever the socket emits reconnect or the mobile app returns to the foreground, fetch GET /rides/active once and feed that response through the same applyRideUpdate reducer used for live socket frames.",
      },
      {
        type: "heading",
        id: "separate-location-from-lifecycle",
        text: "Separating high-frequency coordinates from lifecycle events",
      },
      {
        type: "paragraph",
        text: "Driver GPS coordinates update every few seconds and are disposable—if a packet drops, the next coordinate supersedes it. Lifecycle transitions such as driver assignment, OTP verification, and trip completion are critical and must be persisted atomically before emitting to room subscribers.",
      },
      {
        type: "list",
        items: [
          "Keep location streams throttled and ephemeral without writing every tick to primary trip documents.",
          "Acknowledge critical transitions (accept, start, complete) over idempotent REST endpoints with client request IDs.",
          "Scope socket rooms tightly to rideId and driverId so broadcast fan-out stays minimal.",
        ],
      },
    ],
  },
  {
    slug: "dynamic-form-builder-rbac-saas",
    index: "02",
    title: "Building a Schema-Driven Dynamic Form Builder with Granular RBAC",
    excerpt:
      "Patterns for rendering customizable lead-intake forms on the frontend while enforcing identical validation rules and role-based permissions on the API.",
    category: "Full-Stack & SaaS",
    publishedAt: "2026-10-18",
    readingTime: "7 min read",
    featured: true,
    status: "published",
    relatedProject: "Lead Management System",
    tags: ["Next.js", "TypeScript", "Dynamic Forms", "RBAC"],
    seo: {
      metaTitle: "Schema-Driven Dynamic Form Builder with Granular RBAC",
      metaDescription:
        "Patterns for rendering customizable lead-intake forms while sharing validation parity and enforcing role-based access control on the API.",
      keywords: [
        "dynamic form builder",
        "RBAC",
        "Next.js SaaS",
        "TypeScript validation",
        "CRM architecture",
      ],
      ogTitle: "Schema-Driven Dynamic Form Builder with Granular RBAC",
      ogDescription:
        "Versioned JSON form schemas, shared TypeScript validation, and capability-based RBAC for SaaS teams.",
      ogImage: "",
    },
    keyTakeaways: [
      {
        text: "Store form layouts as versioned JSON schemas so existing lead submissions keep historical field metadata.",
        sectionId: "schema-first-intake-forms",
      },
      {
        text: "Compile the exact same field constraint schema on both client UI and backend submission handlers.",
        sectionId: "shared-validation-parity",
      },
      {
        text: "Separate form-authoring capabilities from lead-viewing and campaign-export permissions.",
        sectionId: "permission-boundaries",
      },
    ],
    content: [
      {
        type: "heading",
        id: "schema-first-intake-forms",
        text: "Schema-first intake instead of hardcoded forms",
      },
      {
        type: "paragraph",
        text: "CRM and campaign teams regularly launch new landing pages with custom qualification fields—drop-downs for city, budget tier, source campaign, or callback slot. Hardcoding React forms for every campaign creates a deployment bottleneck, while unstructured JSON blobs make analytics unreliable.",
      },
      {
        type: "paragraph",
        text: "A versioned schema model solves both problems: admins compose fields in a visual builder, and each published revision locks field keys, data types, and validation constraints for incoming leads.",
      },
      {
        type: "heading",
        id: "shared-validation-parity",
        text: "Sharing validation parity between client and API",
      },
      {
        type: "paragraph",
        text: "Running one shared field-validation helper in TypeScript ensures custom forms show immediate inline errors in the browser while the submission endpoint enforces identical constraints before persisting leads.",
      },
      {
        type: "code",
        language: "ts",
        filename: "form-schema.ts",
        code: `export type FieldType = "text" | "email" | "phone" | "select" | "textarea"

export interface FormFieldSchema {
  key: string
  label: string
  type: FieldType
  required: boolean
  options?: string[]
  maxLength?: number
}

export function validateSubmission(
  fields: FormFieldSchema[],
  payload: Record<string, unknown>
): Record<string, string> {
  const errors: Record<string, string> = {}

  for (const field of fields) {
    const raw = payload[field.key]
    const value = typeof raw === "string" ? raw.trim() : ""

    if (field.required && !value) {
      errors[field.key] = \`\${field.label} is required\`
      continue
    }

    if (field.options && value && !field.options.includes(value)) {
      errors[field.key] = \`Invalid selection for \${field.label}\`
    }
  }

  return errors
}`,
      },
      {
        type: "heading",
        id: "permission-boundaries",
        text: "Enforcing RBAC beyond hiding buttons",
      },
      {
        type: "paragraph",
        text: "Multi-role SaaS dashboards typically separate Super Admins, Campaign Managers, and Sales Counselors. Hiding a delete button or export tab in React only improves UI clarity—every API handler must verify capability claims independently.",
      },
      {
        type: "list",
        items: [
          "Model permissions as explicit resource actions (forms:publish, leads:assign, reports:export) rather than scattering role string checks.",
          "Attach formSchemaVersion to every captured lead so renamed labels never corrupt historical conversion funnels.",
          "Scope list queries at the database layer so sales counselors only retrieve leads assigned to their team or campaign.",
        ],
      },
      {
        type: "callout",
        title: "Auditability benefit",
        text: "Persisting immutable schema snapshots alongside RBAC audit logs makes it straightforward to answer who modified a campaign intake form or reassigned a lead.",
      },
    ],
  },
  {
    slug: "validation-checklists-billing-invoicing-software",
    index: "03",
    title: "Catching Edge-Case Bugs in Billing & Invoicing Workflows",
    excerpt:
      "A practical testing matrix for validating tax splits, discount precedence, line-item rounding, and invoice state transitions before shipping billing releases.",
    category: "QA & Validation",
    publishedAt: "2026-09-24",
    readingTime: "5 min read",
    featured: true,
    status: "published",
    relatedProject: "Ezy Billing",
    tags: ["Feature Testing", "Functionality Validation", "Billing Software"],
    seo: {
      metaTitle: "Catching Edge-Case Bugs in Billing & Invoicing Workflows",
      metaDescription:
        "A QA testing matrix for validating tax splits, discount precedence, line-item rounding, and invoice state locks before shipping releases.",
      keywords: [
        "billing QA",
        "invoicing software testing",
        "feature validation",
        "tax rounding bugs",
        "regression checklist",
      ],
      ogTitle: "Catching Edge-Case Bugs in Billing & Invoicing Workflows",
      ogDescription:
        "Practical release validation checklists for tax rounding, credit notes, and invoice state locks.",
      ogImage: "",
    },
    keyTakeaways: [
      {
        text: "Focus QA checks on boundary conditions like fractional quantities, mixed taxes, and mid-cycle edits.",
        sectionId: "where-billing-bugs-hide",
      },
      {
        text: "Validate penny-level rounding symmetry and state locking across every invoice lifecycle transition.",
        sectionId: "core-validation-matrix",
      },
      {
        text: "Verify currency calculations in integer minor units so floating-point drift never reaches totals.",
        sectionId: "integer-minor-units",
      },
    ],
    content: [
      {
        type: "heading",
        id: "where-billing-bugs-hide",
        text: "Where billing regressions usually hide",
      },
      {
        type: "paragraph",
        text: "Most happy-path billing tests pass cleanly: add two items, apply a percentage tax, generate a PDF, and mark the invoice paid. In real business workflows, bugs appear at the boundaries—fractional quantities, mixed tax rates on the same bill, mid-cycle edits, and partial payments.",
      },
      {
        type: "paragraph",
        text: "When validating invoicing software like Ezy Billing, structuring QA around financial invariants catches subtle mismatches before customers encounter ledger discrepancies.",
      },
      {
        type: "heading",
        id: "core-validation-matrix",
        text: "A repeatable release validation checklist",
      },
      {
        type: "list",
        items: [
          "Rounding symmetry: verify that sum(lineTotals) + sum(taxSplits) equals grandTotal with zero 0.01 drift.",
          "Zero and boundary inputs: test quantity 0, 100% discounts, negative credit adjustments, and multi-decimal unit prices.",
          "Edit and cancel guards: confirm paid or locked invoices cannot silently mutate tax numbers without issuing a proper adjustment.",
          "Export parity: compare on-screen summary totals against printed/PDF invoice totals and ledger reports.",
        ],
      },
      {
        type: "heading",
        id: "integer-minor-units",
        text: "Keeping calculations accurate in integer minor units",
      },
      {
        type: "callout",
        title: "Verify calculations in integer minor units",
        text: "Even when reviewing frontend totals, double-check whether floating-point math (such as 0.1 + 0.2) leaks into displayed currency values when users rapidly toggle quantities or discounts.",
      },
    ],
  },
  {
    slug: "custom-institutional-cms-publishing-workflows",
    index: "04",
    title: "Structuring a Maintainable Institutional CMS for Non-Technical Teams",
    excerpt:
      "Designing page templates, structured notice boards, and clean publishing guardrails so college staff can update public sites confidently without breaking layouts.",
    category: "CMS & Web",
    publishedAt: "2026-08-30",
    readingTime: "5 min read",
    featured: false,
    status: "published",
    relatedProject: "Lilavati College CMS",
    tags: ["CMS Architecture", "Next.js", "Responsive UI", "Content Publishing"],
    seo: {
      metaTitle: "Structuring a Maintainable Institutional CMS for Teams",
      metaDescription:
        "Designing typed page sections, shallow campus navigation, and publishing guardrails so college staff can update websites safely.",
      keywords: [
        "institutional CMS",
        "college website architecture",
        "Next.js CMS",
        "content publishing workflow",
      ],
      ogTitle: "Structuring a Maintainable Institutional CMS",
      ogDescription:
        "Typed page sections and publishing guardrails for non-technical administrative teams.",
      ogImage: "",
    },
    keyTakeaways: [
      {
        text: "Replace free-form HTML blobs with typed sections so institutional pages stay visually consistent.",
        sectionId: "typed-blocks-over-raw-html",
      },
      {
        text: "Keep public navigation shallow so students and parents find admissions and notices in two clicks.",
        sectionId: "shallow-campus-navigation",
      },
      {
        text: "Model time-sensitive announcements with publish workflows, category tags, and attachment validation.",
        sectionId: "publishing-guardrails",
      },
    ],
    content: [
      {
        type: "heading",
        id: "typed-blocks-over-raw-html",
        text: "Why structured content blocks beat raw rich-text editors",
      },
      {
        type: "paragraph",
        text: "Institutional websites—like college portals—are updated daily by administrative staff posting exam schedules, department notices, faculty profiles, and event galleries. Giving editors an unrestricted HTML editor almost always leads to broken mobile tables and mismatched fonts within weeks.",
      },
      {
        type: "heading",
        id: "shallow-campus-navigation",
        text: "Designing shallow navigation for students and staff",
      },
      {
        type: "paragraph",
        text: "By modeling pages with structured sections (hero banner, notice list, department directory, downloadable circular), staff focus purely on accurate campus information while students reach notices and admissions pages within two clicks.",
      },
      {
        type: "heading",
        id: "publishing-guardrails",
        text: "Guardrails that keep campus portals fast and clean",
      },
      {
        type: "list",
        items: [
          "Draft and publish statuses so new academic circulars can be reviewed before appearing on the public homepage.",
          "File size and MIME-type validation on uploaded PDFs and notice banners.",
          "Automatic archival sorting by publish date so outdated admissions notices naturally move off the front page.",
        ],
      },
    ],
  },
  {
    slug: "operational-analytics-automated-reporting-pipelines",
    index: "05",
    title: "Turning Workforce & Task Logs into Automated Operational Reports",
    excerpt:
      "Designing pre-aggregated attendance and project progress pipelines so operational dashboards stay instant even as daily team logs grow.",
    category: "Full-Stack & SaaS",
    publishedAt: "2026-07-15",
    readingTime: "6 min read",
    featured: false,
    status: "published",
    relatedProject: "Quanto Track",
    tags: ["Node.js", "Express", "MongoDB", "Analytics & Reporting"],
    seo: {
      metaTitle: "Workforce & Task Logs to Automated Operational Reports",
      metaDescription:
        "Designing pre-aggregated attendance and task progress rollups in MongoDB and Node.js for fast dashboards and idempotent exports.",
      keywords: [
        "MongoDB analytics",
        "automated reporting",
        "Node.js Express",
        "workforce attendance rollups",
        "idempotent jobs",
      ],
      ogTitle: "Workforce & Task Logs to Automated Operational Reports",
      ogDescription:
        "Pre-aggregated MongoDB rollups and idempotent scheduled reports for workforce operations.",
      ogImage: "",
    },
    keyTakeaways: [
      {
        text: "Separate raw event capture (check-ins, task moves) from read-optimized daily summary rollups.",
        sectionId: "raw-logs-vs-dashboards",
      },
      {
        text: "Include explicit workspace period keys and timezone-safe date boundaries in rollup queries.",
        sectionId: "rollup-period-modeling",
      },
      {
        text: "Make scheduled report generators idempotent so retries never send duplicate summaries.",
        sectionId: "idempotent-report-delivery",
      },
    ],
    content: [
      {
        type: "heading",
        id: "raw-logs-vs-dashboards",
        text: "Don't aggregate raw activity logs on every dashboard load",
      },
      {
        type: "paragraph",
        text: "Workforce and task suites accumulate thousands of small events—daily clock-ins, break timestamps, status changes, and task reassignments. Running multi-collection aggregation pipelines directly on every dashboard refresh works for ten users, then degrades quickly as historical months pile up.",
      },
      {
        type: "heading",
        id: "rollup-period-modeling",
        text: "Modeling daily rollups with timezone-safe boundaries",
      },
      {
        type: "paragraph",
        text: "A cleaner approach writes raw immutable logs for auditability while updating daily summary documents keyed by workspace and local reporting date for instant manager dashboards and weekly exports.",
      },
      {
        type: "code",
        language: "ts",
        filename: "report-key.ts",
        code: `export interface ReportPeriod {
  workspaceId: string
  periodKey: string // e.g. "2026-W46" or "2026-11-12"
  reportType: "attendance" | "tasks"
}

export function buildIdempotencyKey(period: ReportPeriod): string {
  return \`\${period.workspaceId}:\${period.reportType}:\${period.periodKey}\`
}`,
      },
      {
        type: "heading",
        id: "idempotent-report-delivery",
        text: "Ensuring automated exports remain idempotent",
      },
      {
        type: "callout",
        title: "Idempotent scheduled jobs",
        text: "Always key automated report deliveries by workspace, report type, and period identifier so job retries or worker restarts never spam managers with duplicate reports.",
      },
    ],
  },
]

export function getBlogPostBySlug(
  slug: string,
  posts: BlogPost[] = blogPosts
): BlogPost | undefined {
  return posts.find((post) => post.slug === slug)
}

export function getAdjacentBlogPosts(
  slug: string,
  posts: BlogPost[] = blogPosts
): {
  previous: BlogPost | null
  next: BlogPost | null
} {
  const idx = posts.findIndex((post) => post.slug === slug)
  if (idx === -1) {
    return { previous: null, next: null }
  }

  return {
    previous: idx > 0 ? posts[idx - 1] : null,
    next: idx < posts.length - 1 ? posts[idx + 1] : null,
  }
}

export function getRelatedBlogPosts(
  currentPost: BlogPost,
  limit = 2,
  posts: BlogPost[] = blogPosts
): BlogPost[] {
  const others = posts.filter((post) => post.slug !== currentPost.slug)

  return [...others]
    .sort((a, b) => {
      const aSameCategory = a.category === currentPost.category ? 1 : 0
      const bSameCategory = b.category === currentPost.category ? 1 : 0
      return bSameCategory - aSameCategory
    })
    .slice(0, limit)
}
