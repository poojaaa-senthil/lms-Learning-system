# LearnSphere LMS — Smart Interactive Learning Platform

> **Learn Smarter. Grow Faster.**  
> A production-ready, frontend-only Learning Management System built for modern EdTech workflows using **React 18**, **Vite 6**, **Tailwind CSS 3**, **React Router DOM 7**, **Recharts 2**, **jsPDF**, **Context API**, and **Local Storage**.

---

## 1. Project Overview

LearnSphere is an internship portfolio project designed to showcase clean React architecture, responsive SaaS UI/UX, centralized state management, real-time analytics, interactive video playback, timed assessments, automated PDF certificate generation, and comprehensive unit + end-to-end testing.

> **Important Security Note:** Authentication, user profiles, enrollment records, quiz attempts, and certificates are **simulated client-side demonstrations using browser Local Storage**. No backend, database, or production authentication service is connected. Do not use this pattern for sensitive real-world credentials.

---

## 2. Main Features

- **Landing Page (`/`)**: SaaS hero with live dashboard snapshot card, category strip, featured courses, value propositions, learner testimonials, and CTA banner.
- **Simulated Authentication (`/login`, `/register`)**: Validation, password strength indicator, One-Click Demo Student sign-in, guest-only redirects, and protected routes preserving `location.state.from`.
- **Course Explorer (`/courses`)**: Live search across titles/skills/instructors, category pills, level & price filters (Free/Paid), 5-way sorting, Grid/List toggle, and empty-state reset.
- **Course Details (`/courses/:id`)**: Skills, prerequisites, instructor profile, sticky enrollment/wishlist sidebar, unenrollment confirmation modal, syllabus tracking, and direct links to Video Player, Quiz, and Certificates.
- **Video Learning Studio (`/learn/:courseId`, `/learn/:courseId/:lessonId`)**:
  - Embedded HTML5 `<video>` with verified public MP4 streams + automatic fallback source.
  - Custom controls: play/pause, seek bar, ±10s skip, volume/mute, speed (`0.75x–2x`), fullscreen.
  - Keyboard shortcuts (`Space`, `←/→`, `M`, `F`, `Esc`).
  - Automatic playback position persistence & resume banner (`Resuming from MM:SS`).
  - Collapsible curriculum sidebar (desktop & mobile drawer) with completion checkmarks and `Recent` badge.
- **Quiz & Assessment Engine (`/courses/:courseId/quiz`)**:
  - 10 course assessments (50 domain-specific MCQs, 4 options each, 70% pass mark).
  - Live countdown timer with strict cleanup & auto-submit on timeout.
  - Question number navigator, Next/Prev controls, submit confirmation modal.
  - Automatic grading, detailed correct/incorrect answer review with explanations, attempt history, and retake flow.
- **Certificate System (`/certificates`)**:
  - Strict eligibility check requiring **100% lessons completed AND quiz passed (70%+)**.
  - Duplicate-prevention guard inside atomic state updater.
  - Unique certificate IDs (`LS-YYYY-XXXX-XXXX`), portal preview modal (`Esc` closable), and landscape A4 PDF export via **`jsPDF`**.
- **Student Dashboard (`/dashboard`)**: Live KPI stat cards, Continue Learning card with direct video resume, Recharts Weekly Learning Activity `AreaChart`, Recently Accessed courses, interactive Learning Goals CRUD, Upcoming Activities, and Quick Actions.
- **My Learning (`/my-learning`)**: Enrolled Courses & Wishlist tabs, status filters (All / In Progress / Completed), search, sort, live quiz & certificate badges, and removal confirmation modal.
- **Learning Analytics (`/analytics`)**: Dynamic Recharts Daily Study Hours `BarChart`, Category Distribution `PieChart`, Course Completion horizontal `BarChart`, Quiz Performance `BarChart` (scores vs. 70% pass line), and recent activity feed.
- **Profile & Settings (`/profile`, `/settings`)**: Profile editing, avatar color picker, Light/Dark mode switcher, learning targets, notification toggles, reset data modal, and logout.
- **Accessibility & Resilience**: Skip-to-content links, semantic landmarks, `aria-label`s, portal modals with Escape handling and safe default focus, global `ErrorBoundary`, and lazy-loaded route `Suspense` loader.

---

## 3. Technology Stack

| Layer | Technology |
| --- | --- |
| UI Framework | React 18 (JavaScript ES6+) |
| Build Tool | Vite 6 (with `React.lazy()` & manual vendor chunking) |
| Styling | Tailwind CSS 3 (`class`-based dark & light mode) |
| Routing | React Router DOM 7 |
| Charts | Recharts 2 |
| Icons | Lucide React |
| PDF Generation | jsPDF |
| State & Storage | Context API + custom `useLocalStorage` hook |
| Unit/Integration Tests | Vitest + React Testing Library + jsdom |
| End-to-End Tests | Playwright (Microsoft Edge) |

---

## 4. Architecture & Folder Structure

```text
LMS/
├── public/
│   └── favicon.svg
├── docs/screenshots/           # Captured via Playwright E2E
├── e2e/
│   └── student-workflow.spec.js
├── src/
│   ├── __tests__/              # Vitest unit & integration tests
│   ├── components/
│   │   ├── certificates/       # CertificatePreview.jsx
│   │   ├── common/             # Avatar, Badge, Button, ConfirmModal, ErrorBoundary, PageLoader, ProgressBar, StatCard, ToastContainer...
│   │   ├── courses/            # CourseCard, CourseFilters, CourseThumbnail, EnrolledCourseCard
│   │   ├── layout/             # PublicLayout, DashboardLayout, Navbar, Footer, Sidebar, Topbar
│   │   └── routes/             # ProtectedRoute
│   ├── context/                # AuthContext, LearningContext, ThemeContext, ToastContext
│   ├── data/                   # courses.json (10 courses, 73 lessons), quizzes.json (50 MCQs), mockActivity.json
│   ├── hooks/                  # useLocalStorage, useDocumentTitle
│   ├── pages/                  # Lazy-loaded route pages (14 routes + 404)
│   └── utils/                  # progress.js, certificate.js, formatters.js
├── playwright.config.js
├── vercel.json                 # SPA rewrite & caching headers
├── vite.config.js
└── package.json
```

---

## 5. Installation & Run Commands

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Run Vitest unit & integration tests
npm test

# Build optimized production bundle
npm run build

# Preview production build locally
npm run preview

# Run Playwright E2E workflow (requires Chrome/Edge)
npm run test:e2e
```

---

## 6. Demo Login Credentials

Use the **One-Click Demo** button on `/login`, or enter:

- **Email:** `aarav.sharma@learnsphere.edu`
- **Password:** `password123`

The demo account comes pre-populated with:
- 4 enrolled courses (including React 18 at `40%`, UI/UX Design Systems at `100%`, DSA at `30%`, Python at `0%`)
- Saved video playback resume positions (`r-4` at `00:18`, `r-5` at `00:12`)
- Quiz history (`80%` passed for UI/UX Design Systems, `40%` failed for DSA to test review & retake)
- 1 earned certificate (`LS-2026-UI84-K7P2`) ready to preview & download as PDF

---

## 7. Screenshots

| Home (Light Mode) | Course Explorer |
| --- | --- |
| ![Home](docs/screenshots/01-home-light.png) | ![Courses](docs/screenshots/02-courses.png) |

| Student Dashboard (Light) | Student Dashboard (Dark) |
| --- | --- |
| ![Dashboard Light](docs/screenshots/03-dashboard-light.png) | ![Dashboard Dark](docs/screenshots/07-dashboard-dark.png) |

| Video Learning Studio | Quiz Answer Review |
| --- | --- |
| ![Video Player](docs/screenshots/04-video-player.png) | ![Quiz Review](docs/screenshots/05-quiz-review.png) |

| Certificate Preview Modal | Mobile Responsive (390px) |
| --- | --- |
| ![Certificate Modal](docs/screenshots/06-certificate-modal.png) | ![Mobile Dashboard](docs/screenshots/08-mobile-dashboard.png) |

---

## 8. Known Limitations

- **Frontend-only persistence (no cross-device sync)**: All user accounts, enrollments, video resume positions, quiz attempts, and certificates are stored inside the **current browser's `localStorage`**. Progress made on a laptop will **not** automatically sync to a phone or another browser, and clearing browser storage resets the data.
- **Simulated authentication**: Passwords are stored in client-side Local Storage for **portfolio demonstration purposes only**—this is not production-secure authentication.
- **Sample video content**: Lessons stream verified public sample MP4 videos (`media.w3.org` with fallback hosts) rather than proprietary recorded lectures.
- **Upstream deprecation notice**: `recharts@2.15.4` prints an npm deprecation notice encouraging migration to Recharts v3 in a future release.
