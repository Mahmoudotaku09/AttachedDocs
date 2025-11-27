# Design Guidelines: Interactive Language Learning Platform

## Design Approach

**Selected Approach:** Design System (Material Design) + Reference Inspiration (Duolingo, Memrise)

**Rationale:** Educational platforms require clarity and consistency for effective learning while maintaining engagement through motivational elements. Material Design provides the structural foundation, while Duolingo's playful, encouraging aesthetic guides the gamification components.

**Core Design Principles:**
- Clarity over cleverness: Learning content must be immediately understandable
- Progressive disclosure: Don't overwhelm users with information
- Encouraging feedback: Celebrate progress, minimize discouragement
- Distinct admin/student experiences: Different visual hierarchies for different needs

---

## Typography

**Font Families:**
- Primary: Inter (via Google Fonts) - UI elements, navigation, body text
- Secondary: Poppins (via Google Fonts) - Headlines, lesson titles, emphasis

**Hierarchy:**
- Hero Headlines: text-5xl to text-6xl, font-bold (Poppins)
- Section Headers: text-3xl to text-4xl, font-semibold (Poppins)
- Lesson Titles: text-2xl, font-semibold (Inter)
- Body Text: text-base to text-lg, font-normal (Inter)
- UI Labels: text-sm, font-medium (Inter)
- Captions/Metadata: text-xs to text-sm, font-normal (Inter)

---

## Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 8, 12, and 16
- Tight spacing: p-2, gap-2 (within cards, between icons)
- Standard spacing: p-4, gap-4, m-4 (card padding, form fields)
- Section spacing: p-8, gap-8 (between major sections)
- Large spacing: p-12, gap-12 (dashboard sections, admin panels)
- Extra large: p-16 (hero sections, page containers)

**Container Strategy:**
- Student Interface: max-w-4xl (focused learning experience)
- Admin Dashboard: max-w-7xl (data-rich views need space)
- Lesson Content: max-w-3xl (optimal reading width)
- Full-width tables: w-full with responsive overflow

---

## Component Library

### Navigation
**Student Header:**
- Sticky top navigation with language selector, progress indicator, and user avatar
- Breadcrumb trail for lesson navigation
- Mobile: Hamburger menu with slide-out drawer

**Admin Sidebar:**
- Fixed left sidebar (w-64) with collapsible sections
- Icon + label navigation items
- Active state with accent indicator

### Core UI Elements

**Cards:**
- Lesson Cards: Rounded (rounded-xl), subtle shadow (shadow-md), hover lift effect
- Progress Cards: Border accent on left (border-l-4), showing metrics prominently
- Exercise Cards: Clean white background, clear question-answer zones

**Buttons:**
- Primary CTA: Large (px-8 py-4), rounded-lg, for "Start Lesson", "Submit Answer"
- Secondary: Medium (px-6 py-3), outlined style
- Icon Buttons: Square (w-12 h-12), rounded-full for audio playback
- Blurred backgrounds when overlaying images

**Forms:**
- Input Fields: Consistent height (h-12), rounded-md, clear focus states
- Exercise Inputs: Larger text (text-lg) for readability
- Admin Forms: Structured with clear field grouping

### Progress & Gamification

**Progress Indicators:**
- Circular progress for lesson completion (percentage-based)
- Linear bars for daily streak tracking
- Badge displays with subtle glow effect for achievements
- XP/Points counter with animated increment

**Achievement Badges:**
- Circular or shield-shaped icons
- Grid layout (grid-cols-3 to grid-cols-5)
- Locked state (grayscale) vs unlocked (full color)

### Data Display

**Admin Tables:**
- Striped rows for readability
- Sortable headers with icon indicators
- Action buttons in consistent right column
- Responsive: Card view on mobile

**Dashboards:**
- Stat cards in grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-4)
- Charts using a library like Chart.js
- Recent activity feed with timeline visualization

### Interactive Exercise Components

**Question Display:**
- Large, clear question text (text-2xl)
- Visual separation between question and answer area
- Multiple choice: Radio buttons or large tappable cards
- Fill-in-blank: Inline input fields styled distinctly

**Feedback Messages:**
- Success: Green accent border with checkmark icon
- Error: Red accent with explanatory message
- Encouraging micro-copy for both states

**Audio Player:**
- Custom styled player with large play button
- Waveform visualization (using library)
- Playback speed control
- Repeat button prominent

---

## Page Layouts

### Student Interface

**Dashboard:**
- Hero section with greeting, current streak, and daily goal
- "Continue Learning" section with current lesson
- Language selection cards (grid-cols-2 lg:grid-cols-3)
- Recent achievements showcase
- Progress overview with charts

**Lesson View:**
- Fixed header with lesson progress bar
- Content area (max-w-3xl, centered)
- Bottom action bar with "Previous/Next" navigation
- Sidebar (desktop only) showing lesson structure

**Exercise Page:**
- Focused layout, minimal distractions
- Large question area at top
- Answer input/selection area
- Fixed bottom bar with "Check Answer" button
- Progress indicator showing question number

### Admin Interface

**Dashboard:**
- Sidebar navigation always visible (desktop)
- Multi-column stat cards
- Data tables with search and filters
- Charts showing user engagement and completion rates

**Content Management:**
- Split view: List of lessons (left) + Editor (right)
- Rich text editor for lesson content
- Drag-and-drop exercise ordering
- Preview mode toggle

---

## Images

**Hero Images:**
- Student Dashboard: Diverse group of people engaging with language learning (1920x600px)
- Landing Page: Abstract representation of global communication with subtle language elements

**Lesson Thumbnails:**
- Illustrative icons representing lesson topics (e.g., food, travel, business)
- Consistent illustration style across all lessons
- Dimensions: 400x300px

**Achievement Badges:**
- Custom illustrated badges for milestones
- Transparent background PNG format
- 200x200px minimum

**Profile Avatars:**
- Circular crop
- Default avatar for users without custom image
- Support for uploaded images

---

## Animations

**Minimal, Purposeful Only:**
- Success confetti on lesson completion (brief, 2 seconds)
- Smooth transitions for card hover states (transition-all duration-200)
- Progress bar fill animations
- Badge unlock celebration (scale + fade)
- Page transitions: Fade between views (duration-300)

**Avoid:** Excessive scroll animations, parallax effects, or constant motion

---

## Accessibility

- Consistent keyboard navigation throughout
- ARIA labels for all interactive elements
- High contrast ratios (WCAG AA minimum)
- Screen reader announcements for progress updates
- Focus indicators visible on all interactive elements
- Audio controls accessible via keyboard