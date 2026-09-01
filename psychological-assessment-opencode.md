---
name: psychological-assessment-platform
description: Use when building or modifying a web-based psychological assessment platform with configurable assessments, question delivery, scoring, norms, interpretation, reports, user dashboards, professional review, privacy, and administration. Use the supplied UI/UX reference only as inspiration for information hierarchy, conversion flow, assessment discovery, cards, CTA patterns, and content-rich presentation; do not copy proprietary branding, assets, text, or visual identity.
---

# Psychological Assessment Platform

## 1. Product Intent

Build a production-ready Psychological Assessment Platform, not a collection of hardcoded quizzes.

The platform must support multiple assessment families through one configurable assessment engine:

- CFIT — non-verbal/fluid intelligence assessment
- IST — multidimensional intelligence assessment
- Army Alpha — general mental ability assessment
- C3 — Dasar Pengertian Mekanik / mechanical reasoning
- EPP — personality assessment
- MPPI — personality assessment
- C$ — PENDING IDENTIFICATION; do not implement until the exact instrument name/version and authorized scoring specification are provided

The platform must separate:

```text
Assessment Definition
        ↓
Assessment Version
        ↓
Sections / Subtests
        ↓
Items
        ↓
Responses
        ↓
Scoring
        ↓
Norm Conversion
        ↓
Interpretation
        ↓
Report
```

Never hardcode an assessment's questions, scoring rules, norms, or interpretation directly into UI components.

---

## 2. Critical Assessment Integrity Rules

### 2.1 Licensed/proprietary instruments

Treat CFIT, IST, Army Alpha, C3, EPP, MPPI, and any other named psychological instrument as controlled assessment content.

Do not invent or reproduce:

- proprietary question items
- copyrighted stimulus images
- official answer keys
- proprietary norms
- conversion tables
- scoring formulas not supplied by an authorized source
- official interpretation text
- restricted administration procedures

Only implement instrument content supplied by the authorized owner/licensor or by the project owner with documented rights.

If content is unavailable, create the engine/schema and placeholder records only.

### 2.2 Deterministic scoring

The scoring engine must be deterministic and reproducible.

Given:

```text
assessment_version_id
+
responses
+
scoring configuration
+
norm configuration
```

the system must produce the same result.

AI must never change the underlying score.

### 2.3 Professional review

Assessment definitions that require professional review must support:

```text
DRAFT
→ REVIEW
→ REVISION_REQUESTED
→ APPROVED
→ PUBLISHED
→ ARCHIVED
```

Do not expose an unapproved assessment as production-ready.

### 2.4 No automatic diagnosis

The application must not claim that an online score independently establishes a psychiatric or medical diagnosis.

Use appropriate assessment-specific disclaimers and escalation guidance.

---

# 3. UI/UX Reference

Reference site:

https://satupersen.net/

Use it as a UX benchmark for:

- clear hero messaging
- assessment discovery
- category/product cards
- strong CTA hierarchy
- content-rich landing pages
- trust signals
- progressive explanation of services
- clear assessment entry points
- responsive presentation
- result-oriented conversion flow

The reference site currently presents psychology/self-development content, service CTAs, and an assessment catalog. Its assessment section uses cards with title, explanation, and an action such as “Ikuti Tes”; its public assessment flow also provides instructions and disclaimers before testing. Use these patterns as UX inspiration, not as copy or visual assets.

Do not:

- copy the Satu Persen logo
- copy proprietary illustrations
- copy exact text
- scrape/reuse their images
- clone their page pixel-for-pixel
- represent the new product as affiliated with Satu Persen

The resulting design should have its own brand identity and design tokens.

---

# 4. Design Direction

Create a modern, calm, trustworthy psychology product.

Priorities:

1. Trust
2. Clarity
3. Psychological safety
4. Assessment focus
5. Accessibility
6. Mobile usability
7. Professional credibility
8. Conversion without aggressive marketing

Avoid:

- overly clinical hospital aesthetics
- childish quiz aesthetics
- excessive gradients
- excessive animation
- gamification that trivializes psychological assessment
- confusing dashboards
- dense admin interfaces

Use generous whitespace, clear typography, restrained visual hierarchy, and meaningful illustrations.

---

# 5. Public Information Architecture

```text
/
├── Assessment
│   ├── /assessment
│   ├── /assessment/[slug]
│   └── /assessment/category/[slug]
├── About
├── Professional
├── Organization
├── Articles
├── Pricing
├── FAQ
├── Privacy
├── Terms
└── Contact
```

Assessment discovery must support:

- search
- category
- purpose
- duration
- audience
- free/paid
- professional/individual use

Suggested categories:

```text
Intelligence
Mechanical Reasoning
Personality
Career
Education
Workplace
Other Assessment
```

---

# 6. Landing Page UX

Recommended flow:

```text
Header
↓
Hero
↓
Trust / Credibility
↓
Find the Right Assessment
↓
Featured Assessments
↓
How It Works
↓
Why Use This Platform
↓
Professional / Organization CTA
↓
FAQ
↓
Footer
```

Hero:

```text
Understand Yourself.
Measure What Matters.
Grow With Insight.

[Explore Assessments]
[Find My Assessment]
```

The primary CTA should be obvious without being manipulative.

---

# 7. Assessment Catalog UX

Use a card-based catalog inspired by modern assessment/product discovery.

Each card:

```text
Category
Assessment Name
Short Purpose
Estimated Duration
Question/Subtest Count
Audience
Availability
CTA
```

Example:

```text
┌──────────────────────────────┐
│ INTELLIGENCE                 │
│                              │
│ CFIT                         │
│ Non-verbal reasoning         │
│                              │
│ ~ XX minutes                 │
│ Professional Assessment      │
│                              │
│ [View Assessment]            │
└──────────────────────────────┘
```

Never invent duration or question count for an instrument. Read them from the assessment configuration.

---

# 8. Assessment Detail Page

Required sections:

```text
Assessment Hero
Purpose
Who It Is For
What It Measures
Format
Duration
Administration Notes
Result Overview
Professional / Methodology Information
Privacy
Disclaimer
FAQ
CTA
```

CTA states must include:

```text
Start Assessment
Continue Assessment
View Result
Locked / Purchase Required
Unavailable
```

---

# 9. Assessment Session UX

The test interface is the most important user screen.

Layout:

```text
┌─────────────────────────────────────┐
│ Assessment Name             42%     │
│ ███████████░░░░░░░░░░░             │
├─────────────────────────────────────┤
│                                     │
│ Question / Stimulus                 │
│                                     │
│ [Image / Diagram if applicable]     │
│                                     │
│ ○ Answer A                          │
│ ○ Answer B                          │
│ ○ Answer C                          │
│ ○ Answer D                          │
│                                     │
├─────────────────────────────────────┤
│ [Previous]               [Next]     │
└─────────────────────────────────────┘
```

Requirements:

- autosave
- clear progress
- keyboard accessibility
- mobile-first answer controls
- no accidental answer loss
- explicit submit confirmation
- configurable time limits
- configurable navigation restrictions
- configurable randomization
- configurable section breaks

Do not assume all assessments permit back navigation or pausing. Make these configuration-driven.

---

# 10. Question Engine

Support:

```text
SINGLE_CHOICE
MULTIPLE_CHOICE
TRUE_FALSE
LIKERT
RATING
IMAGE_CHOICE
MATRIX
TEXT
NUMERIC
```

For C3 and other visual/mechanical assessments:

```text
stimulus_type = IMAGE
stimulus_asset = controlled asset reference
```

Do not embed restricted assessment images directly in source code.

Question object concept:

```text
Question
├── id
├── assessment_version_id
├── section_id
├── sequence
├── prompt
├── stimulus
├── response_type
├── options
├── required
├── metadata
└── scoring_reference
```

---

# 11. Assessment Families

## 11.1 CFIT

Model as a cognitive/non-verbal assessment.

Support:

```text
Assessment
└── Subtests
    ├── Subtest A
    ├── Subtest B
    ├── Subtest C
    └── Subtest D
```

Use the official subtest names, item counts, timing, scoring, and norms only when supplied by an authorized source.

Engine requirements:

- timed sections if applicable
- visual stimuli
- objective scoring
- raw score
- authorized norm conversion
- profile/report

Do not hardcode guessed CFIT norms.

## 11.2 IST

Model as a multidimensional intelligence assessment.

```text
IST
└── Subtests
    ├── Verbal
    ├── Numerical
    ├── Abstract / reasoning
    ├── Memory
    └── Other official subtests
```

The exact structure must come from the licensed/version-specific administration manual.

## 11.3 Army Alpha

Model as a timed general mental ability assessment with multiple subtests/items.

Support:

- timed sections
- objective responses
- subtest scoring
- raw totals
- authorized norm conversion
- report generation

Do not assume historical Army Alpha forms are interchangeable with a modern localized instrument.

## 11.4 C3 — Dasar Pengertian Mekanik

Classify as:

```text
domain = MECHANICAL_REASONING
```

The engine should support mechanical diagrams/stimuli.

Potential application-level concept groups can include:

```text
Force and Motion
Mechanical Relationships
Gears
Levers
Pulleys
Wheels and Axles
Balance
Simple Machines
Pressure
```

These are schema/domain placeholders, not claims about the official C3 subtest structure.

Use the official C3 specification for:

- item set
- timing
- answer key
- scoring
- norms
- interpretation

## 11.5 EPP

Classify as:

```text
domain = PERSONALITY
```

Support:

- Likert/forced-choice depending on official instrument
- reverse-keyed items
- dimensions
- raw dimension scores
- norm conversion
- profile visualization
- interpretation

Do not assume dimensions or scoring without the authorized instrument specification.

## 11.6 MPPI

Classify as:

```text
domain = PERSONALITY
```

Support the official response format and dimensions supplied by the instrument owner.

The engine must support:

- dimension scoring
- reverse items where applicable
- validity/scales if officially defined
- norms
- interpretation
- report

Do not invent personality dimensions.

## 11.7 C$

Status:

```text
PENDING_IDENTIFICATION
```

Do not implement questions, scoring, norms, or interpretation until the exact full name, publisher/version, and authorized specification are provided.

---

# 12. Generic Assessment Schema

Use a normalized data model.

```text
assessment
├── assessment_id
├── code
├── name
├── domain
├── description
├── status
└── current_version_id

assessment_version
├── version_id
├── assessment_id
├── version
├── methodology_version
├── scoring_version
├── norm_version
├── interpretation_version
├── status
├── effective_from
└── effective_until

assessment_section
├── section_id
├── version_id
├── name
├── sequence
├── time_limit
└── navigation_policy

question
├── question_id
├── section_id
├── sequence
├── prompt
├── stimulus_type
├── stimulus_asset_id
├── response_type
└── metadata

question_option
├── option_id
├── question_id
├── label
├── value
└── sequence

dimension
├── dimension_id
├── version_id
├── code
├── name
└── description

scoring_rule
├── rule_id
├── version_id
├── scope
├── formula/config
└── priority

norm_table
├── norm_id
├── version_id
├── population
├── age_band
├── sex_group
├── education_group
├── raw_score
├── standard_score
└── percentile

interpretation_rule
├── rule_id
├── version_id
├── dimension_id
├── min_score
├── max_score
├── category
├── summary
└── recommendations
```

Actual norm schema must follow the authorized instrument manual.

---

# 13. Session Schema

```text
assessment_session
├── id
├── user_id
├── assessment_version_id
├── organization_id
├── status
├── started_at
├── completed_at
├── expires_at
├── progress
└── metadata

answer
├── id
├── session_id
├── question_id
├── response
├── answered_at
└── response_metadata
```

Never trust score values sent from the browser.

The server must calculate scores from stored responses.

---

# 14. Scoring Pipeline

```text
Stored Responses
↓
Validate Responses
↓
Load Assessment Version
↓
Apply Item Scoring
↓
Apply Reverse Scoring if configured
↓
Calculate Subtest Scores
↓
Calculate Dimensions / Composite Scores
↓
Apply Authorized Norm Conversion
↓
Calculate Percentiles / Categories
↓
Apply Interpretation Rules
↓
Persist Immutable Result Snapshot
↓
Generate Report
```

A result must contain enough metadata to reproduce how it was generated:

```text
assessment_version_id
scoring_version
norm_version
interpretation_version
generated_at
```

---

# 15. Result Architecture

Use:

```text
result
├── id
├── session_id
├── assessment_version_id
├── raw_score
├── derived_score
├── classification
├── generated_at
└── methodology_snapshot

result_dimension
├── result_id
├── dimension_id
├── raw_score
├── standardized_score
├── percentile
├── category
└── interpretation
```

Do not overwrite historical results when assessment definitions change.

---

# 16. Result UX

Result page:

```text
RESULT
│
├── Summary
├── Overall Score
├── Dimension Profile
├── Interpretation
├── Strengths
├── Development Areas
├── Recommendations
├── Methodology
├── Disclaimer
└── Report
```

Use restrained charts:

- horizontal bars
- radar chart only when genuinely useful
- percentile indicators
- profile cards

Avoid presenting psychological scores as a simplistic “good/bad” judgment.

---

# 17. User Dashboard

```text
Dashboard
├── Recent Assessments
├── Results
├── Psychological Profile
├── Reports
├── Recommendations
├── Development Plan
└── Privacy / Data Controls
```

Profile should distinguish:

```text
Observed Assessment Result
vs
Recommendation
vs
User Goal
```

Do not present an inferred profile as a clinical fact.

---

# 18. Admin Assessment Builder

Wizard:

```text
1. Basic Information
2. Assessment Version
3. Sections / Subtests
4. Questions
5. Response Options
6. Dimensions
7. Scoring
8. Norms
9. Interpretation
10. Report
11. Preview
12. Validation
13. Professional Review
14. Publish
```

Validation should detect:

- missing questions
- duplicate sequence
- missing answer key where required
- invalid scoring reference
- missing dimension
- invalid score range
- overlapping interpretation ranges
- missing norm mappings
- missing report sections

---

# 19. Assessment Versioning

Never mutate a published assessment destructively.

Use:

```text
v1.0 → Published
v1.1 → Draft
v2.0 → Draft
```

A completed session permanently references the version used.

---

# 20. Professional Review

Reviewer workflow:

```text
Author
↓
Reviewer
↓
Review Findings
├── Approved
├── Revision Requested
└── Rejected
```

Record:

```text
reviewer_id
reviewed_at
decision
comments
assessment_version_id
```

---

# 21. Reports

Report generator must support:

```text
Cover
Assessment Information
Participant Information
Administration Information
Score Summary
Subtest / Dimension Results
Interpretation
Recommendations
Methodology
Limitations
Disclaimer
Report ID / Verification
```

For professional/enterprise use, support configurable templates.

---

# 22. Privacy and Consent

Before assessment:

```text
Purpose
Data Collected
How Data Is Used
Who Can Access It
Retention Period
User Rights
Consent
```

Store consent version:

```text
consent_type
policy_version
accepted_at
user_id
```

Users must be able to request:

- data export
- account deletion
- assessment history deletion where policy permits
- consent management

---

# 23. Security

Minimum requirements:

```text
HTTPS
Secure Authentication
MFA
Secure Session Cookies
Session Rotation
RBAC
Tenant Isolation
Rate Limiting
Input Validation
CSRF Protection
XSS Protection
SQL Injection Protection
Secure File Upload
Encryption at Rest
Secrets Management
Audit Logging
Backup
Restore Testing
Security Monitoring
```

Assessment content and answer keys are protected resources.

Never send answer keys or scoring rules to the browser unless absolutely required and safe.

Prefer server-side scoring.

---

# 24. Multi-Tenant Architecture

Design for future B2B/enterprise use.

```text
Platform
├── Tenant A
│   ├── Users
│   ├── Assessments
│   ├── Campaigns
│   └── Results
│
├── Tenant B
│   ├── Users
│   ├── Assessments
│   └── Results
│
└── Platform Admin
```

Every tenant-owned entity must have:

```text
tenant_id
```

Authorization must enforce tenant isolation at the service/data layer.

---

# 25. Organization Assessment

Support campaigns:

```text
Organization
↓
Campaign
↓
Assessment
↓
Participants
↓
Invitations
↓
Sessions
↓
Results
↓
Aggregate Analytics
```

Organization dashboards should prefer aggregated results unless individual-result access is explicitly authorized and consented.

---

# 26. Recommendation Engine

Do not let AI modify psychometric scores.

Recommended architecture:

```text
Validated Assessment Result
↓
Deterministic Rules
↓
Approved Recommendation Catalog
↓
Optional AI Explanation
```

AI may:

- explain a result in simpler language
- recommend approved learning resources
- create an action plan from approved content

AI must not:

- diagnose
- invent norms
- alter scores
- invent psychometric validity
- produce unsupported clinical conclusions

---

# 27. Frontend Architecture

Recommended stack:

```text
Next.js
TypeScript
React
Tailwind CSS
Accessible component system
React Hook Form
Zod
```

Suggested structure:

```text
src/
├── app/
│   ├── (public)/
│   ├── (auth)/
│   ├── assessment/
│   ├── dashboard/
│   └── admin/
│
├── components/
│   ├── ui/
│   ├── assessment/
│   ├── results/
│   └── charts/
│
├── features/
│   ├── assessment/
│   ├── session/
│   ├── scoring/
│   ├── results/
│   ├── reports/
│   ├── profile/
│   ├── organization/
│   └── recommendations/
│
├── services/
├── lib/
├── schemas/
└── types/
```

---

# 28. Backend Architecture

Use:

```text
Route / Server Action
↓
Authentication
↓
Authorization
↓
Validation
↓
Service
↓
Domain Engine
↓
Repository
↓
Database
```

Keep scoring and assessment logic in domain services, not React components or route handlers.

---

# 29. Database

Recommended:

```text
PostgreSQL
```

Optional:

```text
Redis
S3-compatible object storage
Queue / background jobs
OpenSearch / PostgreSQL FTS
```

Core tables:

```text
users
profiles
tenants
tenant_members

assessment_categories
assessments
assessment_versions
assessment_sections

questions
question_options
stimulus_assets

dimensions
scoring_rules
norm_tables
interpretation_rules

assessment_sessions
answers

results
result_dimensions
reports

organizations
campaigns
campaign_participants

consents
audit_logs

orders
payments
subscriptions

notifications
recommendations
development_plans
```

---

# 30. API Pattern

Example:

```text
/api/v1/assessments
/api/v1/assessments/:id
/api/v1/assessment-sessions
/api/v1/assessment-sessions/:id
/api/v1/assessment-sessions/:id/answers
/api/v1/results
/api/v1/reports
/api/v1/profile
/api/v1/recommendations
```

Admin:

```text
/api/v1/admin/assessments
/api/v1/admin/questions
/api/v1/admin/scoring
/api/v1/admin/norms
/api/v1/admin/interpretations
/api/v1/admin/reviews
/api/v1/admin/users
/api/v1/admin/audit-logs
```

Every endpoint must validate authorization at the boundary.

---

# 31. Design System

Create project-owned tokens:

```text
colors
typography
spacing
radius
shadow
motion
breakpoints
```

Component hierarchy:

```text
Button
Input
Select
Checkbox
Radio
Progress
Badge
Card
Modal
Drawer
Tabs
Tooltip
Toast
DataTable
Chart
AssessmentQuestion
AssessmentProgress
ResultCard
ScoreCard
ProfileChart
ReportCard
```

All components must be reusable.

---

# 32. Responsive Requirements

Primary priority:

```text
Mobile Assessment
↓
Tablet
↓
Desktop
```

Assessment question screens must work comfortably on 360px+ width.

Do not make desktop tables the only way to access assessment results.

---

# 33. Accessibility

Target:

```text
WCAG 2.2 AA
```

Required:

- keyboard navigation
- semantic HTML
- screen-reader labels
- focus indicators
- accessible error states
- contrast
- reduced-motion support
- accessible charts/alternative summaries

---

# 34. Performance

Target:

```text
LCP < 2.5s
INP < 200ms
CLS < 0.1
```

For assessment sessions:

- save answers efficiently
- avoid unnecessary page reloads
- minimize client bundle
- preload only required stimuli
- use CDN/object storage for controlled assets

---

# 35. Analytics

Track product events:

```text
assessment_viewed
assessment_started
assessment_resumed
question_answered
assessment_abandoned
assessment_completed
result_viewed
report_generated
report_downloaded
recommendation_clicked
payment_started
payment_completed
```

Never send sensitive answer content to analytics providers.

Use anonymous/pseudonymous IDs where possible.

---

# 36. Audit Log

Audit sensitive events:

```text
LOGIN
LOGOUT
ASSESSMENT_CREATED
ASSESSMENT_UPDATED
ASSESSMENT_APPROVED
ASSESSMENT_PUBLISHED
SCORING_UPDATED
NORM_UPDATED
RESULT_GENERATED
REPORT_GENERATED
RESULT_ACCESSED
USER_DATA_EXPORTED
USER_DATA_DELETED
PERMISSION_CHANGED
```

Audit logs must be append-only from normal application flows.

---

# 37. MVP

Build first:

```text
Landing Page
Assessment Catalog
Assessment Detail
Authentication
Consent
Assessment Session
Question Engine
Autosave
Scoring Engine
Interpretation Engine
Result Page
Assessment History
PDF Report
Admin Assessment Builder
Assessment Versioning
Audit Log
Basic RBAC
```

Implement the engine using a small number of authorized sample assessments first.

Do not attempt to encode all proprietary instruments before the engine is validated.

---

# 38. Phase 2

```text
Payment
Subscription
Professional Review
Organization
Campaign
Bulk Participants
Advanced Reporting
Advanced Analytics
Recommendation Engine
Content Management
Notifications
```

---

# 39. Phase 3

```text
AI Explanation
Personal Development Plan
Enterprise SSO
SCIM
Advanced Tenant Controls
API Integration
Mobile Application
```

---

# 40. Definition of Done

A new assessment is production-ready only when:

```text
[ ] Authorized content available
[ ] Instrument/version identified
[ ] Questions validated
[ ] Stimulus assets validated
[ ] Answer keys validated
[ ] Scoring validated
[ ] Norms validated
[ ] Interpretation validated
[ ] Professional review completed where required
[ ] Version created
[ ] Consent configured
[ ] Disclaimer configured
[ ] Result report tested
[ ] Security review completed
[ ] Mobile tested
[ ] Accessibility tested
[ ] Audit logging verified
```

---

# 41. OpenCode Implementation Rules

When implementing this project:

1. Inspect the existing architecture before creating new modules.
2. Preserve the existing Next.js App Router structure.
3. Prefer reusable domain services over duplicated logic.
4. Never hardcode assessment-specific scoring in UI.
5. Never trust client-submitted scores.
6. Calculate scores server-side.
7. Never expose answer keys unnecessarily.
8. Never mutate published assessment versions.
9. Validate every route input.
10. Enforce authorization at the server boundary.
11. Enforce tenant isolation when multi-tenant mode is enabled.
12. Keep assessment content separate from presentation.
13. Keep scoring separate from interpretation.
14. Keep interpretation separate from AI.
15. Use immutable result snapshots.
16. Add tests before modifying scoring logic.
17. Add regression tests for every scoring bug.
18. Never invent psychological norms.
19. Never invent clinical interpretation.
20. Do not copy Satu Persen branding, assets, text, or proprietary UI.
21. Use the Satu Persen site only as a UX benchmark for hierarchy and interaction patterns.
22. Keep the new product's brand and design system original.
23. Prefer accessible components.
24. Prefer server-side authorization and validation.
25. Log security-sensitive administrative actions.

---

# 42. First Development Milestone

Before implementing full assessments, build:

```text
Milestone 1

Assessment Definition
        ↓
Assessment Version
        ↓
Section
        ↓
Question
        ↓
Response
        ↓
Scoring Rule
        ↓
Result
        ↓
Interpretation
        ↓
Report
```

Use a synthetic/sample assessment to prove the engine.

Only after the engine passes automated tests should authorized CFIT/IST/Army Alpha/C3/EPP/MPPI content be loaded.

---

# 43. Quality Principle

The product must optimize for:

```text
Psychometric Integrity
        >
Visual Polish
        >
Feature Quantity
```

A beautiful assessment application with incorrect scoring is unacceptable.

The UI should make the assessment easy to complete, while the backend guarantees that the result is traceable, reproducible, secure, and based on an authorized instrument specification.
