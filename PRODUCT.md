# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- Framework: Next.js (App Router) + TypeScript + Tailwind CSS
- Backend / Database / Auth / Storage: Supabase (Free Tier, PostgreSQL + RLS)
- Hosting: Vercel (Hobby Free Tier)
- Source Control: GitHub (`https://github.com/appolluxx/ssm.studentcouncil.git`; plan to transfer to a Student Council GitHub Organization for handover)
- Domain: start on `*.vercel.app`, future CNAME `council.surasak.ac.th` pointing from school DNS without putting load on the school server

## Users

- **Primary — Students of Surasakmontree School (SSM):** opening the site on their phones between classes or after school to read council news/posters, check the event calendar, jump to school systems, report issues or suggestions, vote in activities, check camps/senior portfolios, find buildings/rooms, and borrow/return items via QR.
- **Secondary — Student Council team (`editor`):** non-coding members creating and editing drafts (news, events, camps, portfolios, members, map data, borrow items) and submitting them for review.
- **Secondary — Student Council President & Advisor (`approver`):** reviewing the approval queue, approving/publishing or sending items back with feedback, managing polls, and handling complaints/audit logs.
- **Secondary — Student Council Web/Tech Maintainer (`super_admin`):** managing team roles, academic years, importing the student verification roster (CSV), site settings, and generation handover.

## Product Purpose

Provide a single mobile-first Student Hub and no-code management portal for the Surasakmontree School Student Council — centralizing student services while letting council members maintain everything without writing code, and passing the site cleanly to future council generations. Success means students can find services and submit verified one-time actions quickly from mobile, and council teams can publish safely through an approval workflow with zero hosting cost.

## Positioning

Unlike the school's institutional portal (`www.surasak.ac.th`), which must serve administrative, parent, teacher, and procurement functions across dense menus, this site serves strictly as a student-facing service hub that links out to existing school systems (`ssm.vseries.app`, `app.surasak.ac.th/student_course_regis`, `app.surasak.ac.th/billing`, `www.surasak.ac.th`) rather than rebuilding them — inspired functionally by peer student-council hubs like `benalpha.pages.dev`, while adding a built-in approval workflow and server-verified student database.

## Operating Context

- Council publishing ritual: team drafts content → submits to `pending_review` → president/advisor approves to `published` (or returns with revision notes to `rejected`/`draft`).
- Academic-year cycle: content, rosters, and council directories are scoped by `academic_years` so prior generations remain archived and intact during handover.
- Hosting constraint: zero recurring cost; do not offload traffic or compute onto the school's existing server.
- Image/storage awareness: Free Tier storage limits (Supabase 1 GB) require client-side WebP compression for uploads and external links for large portfolio PDFs where practical.

## Capabilities and Constraints

**Confirmed v1 scope (10 core modules, phased rollout 0–4):**
1. News & posters
2. Events calendar
3. Quick links to existing school systems
4. Issue reporting & suggestions (feedback)
5. Student council members directory
6. Campus building & room map
7. Online activity voting (with secret-ballot separation option)
8. Senior university portfolios archive
9. Camps & external activities feed
10. QR-based borrowing & return (e.g., umbrellas, sports equipment)

**Confirmed technical/security constraints:**
- Student verification database (`students`) stays strictly private server-side; never expose the roster to the browser.
- Configurable per-activity submission limits (`once_per_student`, `once_per_day`, `unlimited`) enforced at both server and database (`UNIQUE`) level.
- Public queries read only `status = 'published'` enforced via PostgreSQL RLS.
- PDPA compliance: data minimization, consent confirmation for senior portfolios, and `/privacy` page.

**Explicitly undecided facts (confirm before Phase 2+ / launch):**
- Additional modules hinted by the user ("เดี๋ยวมีเพิ่มเติม")
- Exact student verification credential pair (e.g., student ID + date of birth vs. issued code vs. school email)
- Whether `/feedback` requires verification on every submission or permits anonymous display/submission
- Exact list of `approver` positions and whether `quick_links` / `borrow` edits require approval
- Exact Vercel project slug and timeline for `council.surasak.ac.th` DNS setup
- Whether the site will adopt a custom council nickname/wordmark (similar in role to Benalpha) or stay `SSM Student Council`

## Brand Commitments

- Official council identity confirmed from real posters & assets:
  - Thai name: สภานักเรียนโรงเรียนสุรศักดิ์มนตรี (school acronym `ส.ศ.ม.`, English `SURASAK MONTREE SCHOOL` / `SSM`)
  - Current generation: รุ่นที่ 55 (ปีการศึกษา 2569), internally referred to as `ก.น.` (`KOR NOR`)
  - Signature annual sports event: ราชพฤกษ์เกมส์ (`RATCHAPRUEK GAME`) with 5 houses (ม่วง Surasee, ชมพู Rapeepat, เขียว Sakthamrong, ส้ม Monpakdee, ฟ้า)
  - Official social handles: Instagram `@ssm.studentcouncil`, Facebook `สภานักเรียนโรงเรียนสุรศักดิ์มนตรี`
- Visual direction locked: **SSM Varsity Editorial (Rounded)** — bold editorial energy matching real `@ssm.studentcouncil` posters (Electric Royal Blue, Varsity Signal Gold, Blueprint Grid, real campus photography) with softened modern rounded cards (`12px–22px`) and breathing gutters rather than boxy `0–4px` grids.
- Avoid dated/institutional government-portal clutter, corporate-bank blandness, generic AI aesthetics, boxy harsh grids, and heavy 3D/WebGL on core utility pages.
- Approved design reference sources for future layout/wordmark refinement: `recent.design` (modern UI/interaction inspo) and `fontinlogo.com` (wordmark typography reference).

## Evidence on Hand

- Official Student Council emblem PNG on hand: `logo/couisin.PNG` (8-pointed gold/amber sunburst with royal-blue crest & ribbon `สภานักเรียนโรงเรียนสุรศักดิ์มนตรี`)
- Official Surasakmontree School emblem PNG on hand: `logo/ssm.PNG` (`โรงเรียนสุรศักดิ์มนตรี`)
- Real council IG/Facebook poster references reviewed (9 posters from `@ssm.studentcouncil`: คณะสี 2569, PRE KOR NOR รุ่น 55, เครื่องแต่งกาย ส.ศ.ม., กำหนดสอบปลายภาค, Music Band & Folk Song, Back to School Oct 29, Ratchapruek Game 48 Sports Shirt & 5 Houses, โหวตเสื้อกีฬาคณะสี)
- Approved homepage North Star mockups (with softened-corner refinement recorded): `.impeccable/mocks/v3-ssm-editorial-mobile.jpg` and `.impeccable/mocks/v3-ssm-editorial-desktop.jpg`
- Reference peer student council website reviewed: `https://benalpha.pages.dev/` (Benchamatheputhit School)
- Existing school website reviewed: `https://www.surasak.ac.th/` (Surasakmontree School)
- Architecture & full technical spec: `docs/SPEC.md`
- Design system specification: `DESIGN.md`
- **Absences (do not fabricate in shipping UI):** real council member portraits, real student roster CSV, real campus map graphic, real senior portfolio files/permissions, and real candid hero photography with student consent.

## Product Principles

1. **Hub over rebuild:** link directly to working school systems instead of duplicating them.
2. **No-code sustainability:** every routine council update happens in `/admin` and survives annual student handover.
3. **Verify safely, collect minimally:** enforce identity and one-per-student limits strictly server-side while respecting student privacy.
4. **Approval before publish:** no accidental or unreviewed public announcements.
5. **Zero-cost resilience:** stay reliably inside Free Tiers without burdening school infrastructure.

## Accessibility & Inclusion

- Thai-first readability with generous line-heights for vowels/tone marks and plain, polite Thai microcopy.
- Mobile-first touch comfort (`>= 44×44px` tap targets) for everyday smartphone usage.
- Target WCAG 2.1 AA contrast, keyboard navigation, and non-color-only status indicators across both public pages and `/admin`.
