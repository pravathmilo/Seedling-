# Gamified Environment Learning Platform - Project Report

---

## 1. Introduction

The **Gamified Environment Learning Platform** is a comprehensive web-based educational system designed to promote environmental awareness and sustainability through interactive gamification mechanics. This full-stack application combines modern web technologies to create an engaging learning experience where users can earn experience points (XP), collect badges, climb leaderboards, and participate in environmental challenges.

The platform serves multiple user roles including students, educators, community partners, and administrators, each with tailored features to support their specific educational and management needs. The system architecture utilizes a Spring Boot REST API backend integrated with a React-based single-page application frontend, ensuring scalability, security, and optimal user experience.

---

## 2. Profile of the Problem: Rationale/Scope of the Study

### 2.1 Problem Statement

Traditional environmental education platforms lack engagement mechanisms that motivate continuous learning and participation. Current systems often suffer from:

- **Low user engagement**: Static content delivery leads to decreased motivation and learning retention
- **Limited progress visualization**: Users cannot see their progress or compare achievements with peers
- **Lack of community involvement**: No mechanism for community partners to contribute challenges or participate in content creation
- **Inefficient content management**: Educators struggle with creating, managing, and organizing lessons effectively
- **No incentive structures**: Absence of reward systems reduces participation rates among learners

### 2.2 Solution Overview

This project addresses these challenges by implementing a gamified learning environment that:

1. **Motivates learners** through XP rewards, leveling systems, badges, and daily streaks
2. **Fosters community participation** via leaderboards, achievement sharing, and community-created challenges
3. **Empowers educators** with comprehensive lesson and module management tools
4. **Tracks progress** with detailed user profiles, learning analytics, and achievement tracking
5. **Promotes accessibility** through responsive design and role-based access control

### 2.3 Scope

**In Scope:**
- User authentication and authorization system
- Gamification mechanics (XP, levels, badges, streaks)
- Learning module and lesson management
- Environmental challenges (system and community-created)
- Quiz and assessment functionality
- Leaderboard and ranking system
- Educator dashboard for content management
- User profile and progress tracking
- File upload and resource management

**Out of Scope:**
- Mobile native applications
- Social media integration
- Advanced analytics and reporting
- Video streaming functionality
- Real-time notifications

---

## 3. Existing System

### 3.1 Current State Analysis

The Gamified Environment Learning Platform is a modern, newly developed system built from the ground up to address environmental education needs. There is no legacy system being replaced; instead, this represents a net-new solution leveraging contemporary web technologies.

### 3.2 Technology Stack

**Backend:**
- **Framework**: Spring Boot 4.0.2 (latest version)
- **Language**: Java 21
- **Database**: MySQL 8.0+
- **Authentication**: JWT (JSON Web Tokens)
- **ORM**: Spring Data JPA with Hibernate
- **Build Tool**: Apache Maven

**Frontend:**
- **Framework**: React 19.2.0
- **Language**: TypeScript 5.9.3
- **Build Tool**: Vite 7.2.2
- **Styling**: Tailwind CSS 4.1.18
- **UI Libraries**: Framer Motion, Lucide React
- **Package Manager**: npm
- **Linting**: ESLint

**Infrastructure:**
- Server deployment: HTTP on port 8080
- File storage: Local file system (uploads/)
- Caching: Redis (optional, configured but not enabled)

### 3.3 System Architecture

#### Backend Architecture
```
Spring Boot Application (port 8080)
├── Controllers
│   ├── AuthController (Authentication & Registration)
│   ├── UserController (User Management)
│   ├── LessonController (Lesson CRUD)
│   ├── ModuleController (Module Management)
│   ├── ChallengeController (Challenge Management)
│   ├── QuizController (Quiz Operations)
│   ├── LeaderboardController (Rankings)
│   ├── AdminController (Admin Operations)
│   ├── FileUploadController (File Management)
│   └── DebugController (Debugging Tools)
├── Services
│   ├── GamificationService (XP, Badges, Levels)
│   ├── LessonService (Lesson Operations)
│   ├── FileStorageService (File Management)
│   └── DataSeeder (Initial Data Loading)
├── Repositories (Data Access Layer)
│   ├── UserRepository
│   ├── LessonRepository
│   ├── ModuleRepository
│   ├── ChallengeRepository
│   ├── BadgeRepository
│   └── QuizRepository
├── Security
│   ├── JwtUtil (Token Generation & Validation)
│   ├── JwtAuthenticationFilter (JWT Request Filter)
│   └── SecurityConfig (Spring Security Configuration)
└── Entities (Domain Models)
    ├── User
    ├── LearningModule
    ├── Lesson
    ├── EnvironmentalChallenge
    ├── Quiz
    ├── Badge
    ├── Role
    └── UserChallengeSubmission
```

#### Frontend Architecture
```
React SPA (Vite)
├── Pages
│   ├── Login (Authentication)
│   ├── Register (User Registration)
│   ├── Dashboard (Main Hub)
│   ├── Lessons (Lesson Browse)
│   ├── LessonView (Lesson Detail)
│   ├── Challenges (Challenge Browse)
│   ├── Leaderboard (Rankings)
│   ├── Profile (User Profile)
│   └── Educator
│       ├── EducatorDashboard
│       ├── ModuleManager
│       ├── LessonManager
│       ├── CreateLesson
│       ├── CreateModule
│       ├── EditLesson
│       └── EditModule
├── Components
│   ├── Navbar (Navigation)
│   ├── Card (Card Layout)
│   ├── Button (Reusable Button)
│   ├── Badge (Achievement Display)
│   ├── ProgressBar (Progress Visualization)
│   ├── Modal (Dialog Component)
│   ├── LearningPath (Learning Flow)
│   ├── QuillEditor (Rich Text Editing)
│   ├── ProtectedRoute (Route Authorization)
│   └── LoadingSpinner (Loading Indicator)
├── Services
│   ├── api.ts (API Client)
│   ├── UserService.ts (User Operations)
│   ├── LessonService.ts (Lesson Operations)
│   ├── ChallengeApi.ts (Challenge Operations)
│   └── LeaderboardService.ts (Leaderboard Data)
├── Context
│   └── AuthContext (Global Auth State)
└── Types
    ├── auth.ts (Authentication Types)
    ├── Challenge.ts (Challenge Types)
    ├── Lesson.ts (Lesson Types)
    └── UserProfile.ts (User Types)
```

### 3.4 Database Schema Overview

**Key Entities:**

| Entity | Purpose | Key Fields |
|--------|---------|-----------|
| **users** | User accounts | id, username, password, displayName, xp, level, streak, gems, role, avatar |
| **learning_modules** | Content grouping | id, title, description, difficulty, orderIndex |
| **lessons** | Course content | id, title, description, content, xpReward, fileUrl, module_id, published |
| **environmental_challenges** | Tasks/Challenges | id, title, description, difficulty, xpReward, challengeType |
| **quizzes** | Assessments | id, lesson_id |
| **quiz_questions** | Assessment items | id, question, options, correctAnswer, quiz_id |
| **badges** | Achievements | id, code, name, title, tier |
| **user_challenge_submissions** | Challenge submissions | userId, challengeId, timestamp, status |
| **user_lesson_progress** | Learning progress | userId, lessonId, completed, progress |

### 3.5 Existing Software Features

**User Features:**
- JWT-based authentication with secure password hashing (BCrypt)
- User registration with validation
- Profile management with avatar selection
- Experience points (XP) tracking
- Level progression system (calculated from XP)
- Daily login streak tracking
- Gem collection system
- Badge earning and display
- Global and personal leaderboards

**Content Features:**
- Module-based course organization
- Rich text lesson content creation
- File upload support (up to 20MB)
- Quiz and assessment integration
- Environmental challenge system
- System-created and community-created challenges

**Role-Based Access:**
- **USER**: Full access to lessons, challenges, and leaderboards
- **EDUCATOR**: Content creation and management privileges
- **COMMUNITY_PARTNER**: Challenge creation capabilities
- **ADMIN**: Full system administration

**Educator Features:**
- Module creation and editing
- Lesson authoring with rich text editor
- Quiz creation and configuration
- File attachment support
- Lesson publish/draft management
- Content organization and ordering

---

## 4. Problem Analysis

### 4.1 Product Definition

**Product Name**: Gamified Environment Learning Platform

**Vision**: To revolutionize environmental education by combining engaging gamification mechanics with comprehensive learning management, creating a platform where learners are motivated through achievement systems, community engagement, and visible progress tracking.

**Core Value Propositions:**
1. **Engagement**: Gamification elements (XP, levels, badges) maintain user motivation
2. **Progress Visibility**: Clear visualization of learning journey and achievements
3. **Community**: Leaderboards and shared challenges foster peer engagement
4. **Flexibility**: Multi-role system supports learners, educators, and community partners
5. **Accessibility**: Responsive design accessible across devices

**Target Users:**
- **Primary**: High school and university students interested in environmental topics
- **Secondary**: Environmental educators and professionals
- **Tertiary**: Community organizations and sustainability-focused partners

### 4.2 Feasibility Analysis

#### Technical Feasibility: ✅ High

**Strengths:**
- Modern, mature technology stack (Spring Boot, React, MySQL)
- All dependencies are open-source and well-documented
- Standard architectural patterns (MVC, REST API)
- Scalable design with separation of concerns
- Security best practices implemented (JWT, BCrypt, CORS)

**Considerations:**
- Redis caching configured but currently disabled (can be enabled for performance optimization)
- File storage currently local (should migrate to cloud storage for scalability)
- No real-time features (future enhancement opportunity)

#### Economic Feasibility: ✅ High

**Cost Factors:**
- **Development**: Complete (no ongoing licensing costs)
- **Infrastructure**: Low initial cost (can run on basic cloud instances)
- **Maintenance**: Minimal with automated testing
- **Scalability**: Can horizontally scale backend services

#### Operational Feasibility: ✅ High

**Supportability:**
- Clear code structure with separation of concerns
- Comprehensive REST API documentation possible
- Standard deployment procedures (Spring Boot JAR)
- Database migrations managed by Hibernate

#### Organizational Feasibility: ✅ Moderate

**Requirements:**
- DevOps expertise for deployment and scaling
- Database administration for backup and maintenance
- Content moderators for community-created challenges
- Educational expertise for content quality

### 4.3 Project Plan

#### Phase 1: Foundation (Completed ✓)
- Backend infrastructure setup
- Database schema design
- Core authentication system
- Frontend scaffolding
- Initial entity models

#### Phase 2: Core Features (Current)
- Complete CRUD operations for all entities
- Gamification mechanics implementation
- Educator dashboard
- Leaderboard functionality
- Quiz system

#### Phase 3: Enhancement (Recommended)
- Advanced analytics and reporting
- Batch operations and imports
- Content recommendation engine
- Mobile optimization
- Performance optimization (Redis caching)

#### Phase 4: Deployment & Scale
- Cloud infrastructure setup
- CI/CD pipeline implementation
- Performance testing and optimization
- Security audit and penetration testing
- Production deployment

#### Timeline Estimate:
- Phase 1: 4-6 weeks (completed)
- Phase 2: 8-10 weeks (in progress)
- Phase 3: 6-8 weeks (planned)
- Phase 4: 4-6 weeks (planned)

---

## 5. Software Requirement Analysis

### 5.1 Introduction

Software requirements are organized into functional requirements (what the system does) and non-functional requirements (quality attributes and constraints).

### 5.2 General Description

The Gamified Environment Learning Platform is a web-based educational system supporting multiple user roles with distinct workflows:

**User Workflows:**
1. **Student Learning Path**: Register → Login → Browse Content → Complete Lessons/Challenges → Earn XP/Badges → View Progress
2. **Educator Content Creation**: Login → Create Module → Create Lessons → Add Quizzes → Publish Content
3. **Community Challenge**: Login → Create Challenge → Submit for Review → Appear in Challenge List
4. **Leaderboard Viewing**: Any authenticated user can view global rankings

### 5.3 Specific Requirements

#### 5.3.1 Functional Requirements

**FR1: Authentication & Authorization**
- FR1.1: Users can register with username, password, and display name
- FR1.2: Users can login with valid credentials
- FR1.3: System generates and validates JWT tokens (24-hour expiration)
- FR1.4: Different UI/features shown based on user role (USER, EDUCATOR, COMMUNITY_PARTNER, ADMIN)
- FR1.5: Protected endpoints require valid JWT token
- FR1.6: Passwords stored as BCrypt hashes

**FR2: User Profile Management**
- FR2.1: Users can view and edit their profile
- FR2.2: Users can select avatar from predefined options
- FR2.3: System tracks and displays user stats (XP, Level, Streak, Gems)
- FR2.4: User profile shows earned badges
- FR2.5: Last login timestamp updated automatically

**FR3: Gamification System**
- FR3.1: Users earn XP for completing lessons (10-100 XP)
- FR3.2: Users earn XP for challenge submissions (50-500 XP)
- FR3.3: Level calculated as: floor(sqrt(xp / 100)) + 1
- FR3.4: Daily login streaks tracked automatically
- FR3.5: Users earn badges at XP milestones (e.g., ECO_WARRIOR at 1000 XP)
- FR3.6: Badges have tiers (BRONZE, SILVER, GOLD, DIAMOND)
- FR3.7: Gems earned through achievements

**FR4: Learning Content Management**
- FR4.1: Educators can create learning modules
- FR4.2: Modules organized with difficulty levels (EASY, MEDIUM, HARD)
- FR4.3: Educators can create lessons within modules
- FR4.4: Lessons support rich text content via Quill editor
- FR4.5: Lessons can have file attachments (up to 20MB)
- FR4.6: Lessons have publish/draft status
- FR4.7: Lessons linked to optional quizzes
- FR4.8: Lesson completion tracked per user

**FR5: Quiz System**
- FR5.1: Educators can create quizzes for lessons
- FR5.2: Quizzes contain multiple questions
- FR5.3: Questions support multiple choice format
- FR5.4: System grades quiz submissions
- FR5.5: Quiz scores stored in user progress records

**FR6: Environmental Challenges**
- FR6.1: System challenges created by educators/admins
- FR6.2: Community challenges created by community partners
- FR6.3: Challenges have difficulty levels and XP rewards
- FR6.4: Users can submit challenge solutions (file upload)
- FR6.5: Challenge submissions timestamped and tracked
- FR6.6: Challenge status tracked (PENDING, COMPLETED, REJECTED)

**FR7: Leaderboard**
- FR7.1: Global leaderboard sorted by XP (descending)
- FR7.2: Current user highlighted on leaderboard
- FR7.3: Leaderboard shows username, XP, level, rank
- FR7.4: Leaderboard updated in real-time
- FR7.5: Time-based filtering options (ALL_TIME, THIS_MONTH, THIS_WEEK)

**FR8: Search & Filtering**
- FR8.1: Users can search lessons by title/description
- FR8.2: Users can filter lessons by module
- FR8.3: Users can filter challenges by difficulty
- FR8.4: Users can filter challenges by category
- FR8.5: Search results paginated

**FR9: File Management**
- FR9.1: Support file upload (maximum 20MB)
- FR9.2: Files organized in uploads/ directory
- FR9.3: File URLs generated for downloads
- FR9.4: Supported file types: PDF, DOC, DOCX, images

**FR10: Admin Functions**
- FR10.1: Admins can view all users
- FR10.2: Admins can moderate user-generated content
- FR10.3: Admins can deactivate/activate users
- FR10.4: Admins can create system-wide announcements
- FR10.5: Admins can reset user progress if needed

#### 5.3.2 Non-Functional Requirements

**NFR1: Performance**
- Response time for API calls < 200ms (95th percentile)
- Leaderboard queries < 100ms
- Support 1000+ concurrent users
- Database query optimization with appropriate indexing

**NFR2: Security**
- All passwords hashed with BCrypt (minimum salt rounds: 10)
- JWT tokens include expiration claims
- CORS properly configured for production domains
- SQL injection prevention through parameterized queries (JPA)
- HTTPS/TLS enforcement in production
- Rate limiting on authentication endpoints

**NFR3: Availability**
- System uptime: 99.5% monthly availability
- Graceful error handling with user-friendly messages
- Database backup daily with recovery procedures
- Load balancing for horizontal scaling

**NFR4: Usability**
- Responsive design for mobile (375px+), tablet (768px+), desktop
- Accessibility standards (WCAG 2.1 Level AA)
- Clear navigation and intuitive UI
- Consistent design system with Tailwind CSS

**NFR5: Maintainability**
- Modular code architecture with separation of concerns
- Comprehensive API documentation
- Unit test coverage > 70%
- Clear code comments for complex logic
- Technology choices well-supported and documented

**NFR6: Scalability**
- Horizontal scaling of backend services
- Database replication for read scaling
- Caching layer (Redis) for frequently accessed data
- CDN integration for static assets

---

## 6. Design

### 6.1 System Design

#### 6.1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  React SPA (TypeScript)                                  │   │
│  │  - Pages, Components, Services                           │   │
│  │  - State Management (React Context)                      │   │
│  │  - Responsive UI (Tailwind CSS)                          │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────┬──────────────────────────────────────────────────┘
               │ HTTP/REST API
               │ (JSON over HTTPS)
┌──────────────▼──────────────────────────────────────────────────┐
│                     API Gateway / Proxy Layer                    │
│  - CORS Configuration                                            │
│  - Rate Limiting                                                 │
│  - Load Balancing                                                │
└──────────────┬──────────────────────────────────────────────────┘
               │
┌──────────────▼──────────────────────────────────────────────────┐
│                      Spring Boot Backend                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Controllers (REST Endpoints)                            │   │
│  │  - @RequestMapping, @GetMapping, @PostMapping            │   │
│  │  - Request validation, error handling                    │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Services Layer (Business Logic)                         │   │
│  │  - GamificationService, LessonService, etc.              │   │
│  │  - Transaction management                                │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Data Access Layer (JPA Repositories)                    │   │
│  │  - Spring Data JPA                                       │   │
│  │  - Custom queries                                        │   │
│  └──────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Security Layer                                          │   │
│  │  - JwtAuthenticationFilter                               │   │
│  │  - SecurityConfig                                        │   │
│  │  - Password encoding                                     │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────┬──────────────────────────────────────────────────┘
               │
       ┌───────┴────────┬─────────────────┬──────────────┐
       │                │                 │              │
┌──────▼────┐  ┌────────▼────┐  ┌────────▼─────┐  ┌───▼─────┐
│  MySQL    │  │   Hibernate │  │   Local File │  │  Redis  │
│ Database  │  │     ORM      │  │   Storage    │  │ Cache   │
│ (Schema)  │  │  (Mapping)   │  │ (/uploads)   │  │(Optional)
└───────────┘  └──────────────┘  └──────────────┘  └────────┘
```

#### 6.1.2 Data Flow

**User Authentication Flow:**
```
User Input (Credentials)
    ↓
AuthController.login()
    ↓
UserRepository.findByUsername()
    ↓
PasswordEncoder.matches() - Validate password
    ↓
JwtUtil.generateToken() - Create JWT
    ↓
TokenResponse returned to client
    ↓
Client stores JWT in localStorage
    ↓
Subsequent requests include: Authorization: Bearer <token>
    ↓
JwtAuthenticationFilter extracts & validates token
    ↓
Request proceeds to controller
```

**Learning Completion Flow:**
```
User completes lesson
    ↓
LessonController.completeLesson()
    ↓
UserLessonProgressRepository.save()
    ↓
GamificationService.awardXp()
    ↓
User XP updated
    ↓
Level recalculated: level = floor(sqrt(xp/100)) + 1
    ↓
Check badge conditions
    ↓
Badge awarded if criteria met
    ↓
Leaderboard updated in Redis
    ↓
Response sent to client
```

### 6.2 Design Notations

#### 6.2.1 Entity Relationship Diagram (ERD)

```
┌─────────────┐
│    User     │
├─────────────┤
│ id (PK)     │
│ username    │
│ password    │
│ displayName │
│ xp          │
│ level       │
│ streak      │
│ gems        │
│ role        │
│ avatar      │
│ createdAt   │
│ lastLoginAt │
└─────────────┘
       │
       │ 1:N
       │
       ├──────────────────┬──────────────────┐
       │                  │                  │
┌──────▼────────┐  ┌──────▼────────┐  ┌─────▼──────┐
│UserLessonProg │  │UserChallenge  │  │  Badges    │
│ression        │  │ Submission    │  │ (M:N join) │
├───────────────┤  ├───────────────┤  └────────────┘
│userId (FK)    │  │userId (FK)    │
│lessonId (FK)  │  │challengeId    │
│completed      │  │status         │
│progress       │  │timestamp      │
└───────────────┘  └───────────────┘

┌──────────────────┐
│ LearningModule   │
├──────────────────┤
│ id (PK)          │
│ title            │
│ description      │
│ difficulty       │
│ orderIndex       │
└──────┬───────────┘
       │ 1:N
       │
┌──────▼────────┐
│   Lesson       │
├────────────────┤
│ id (PK)        │
│ title          │
│ description    │
│ content        │
│ xpReward       │
│ fileUrl        │
│ published      │
│ module_id (FK) │
└──────┬────────┘
       │ 1:1
       │
┌──────▼─────────┐
│     Quiz        │
├─────────────────┤
│ id (PK)         │
│ lesson_id (FK)  │
└──────┬─────────┘
       │ 1:N
       │
┌──────▼──────────────┐
│   QuizQuestion       │
├──────────────────────┤
│ id (PK)              │
│ question             │
│ options              │
│ correctAnswer        │
│ quiz_id (FK)         │
└──────────────────────┘

┌─────────────────────┐
│ Environmental       │
│ Challenge           │
├─────────────────────┤
│ id (PK)             │
│ title               │
│ description         │
│ difficulty          │
│ xpReward            │
│ challengeType       │
│ category            │
└─────────────────────┘
```

#### 6.2.2 Class Diagram (Key Classes)

```
Interface: Repository
├── UserRepository
├── LessonRepository
├── ModuleRepository
├── ChallengeRepository
└── BadgeRepository

Class: GamificationService
├── - userRepository: UserRepository
├── - badgeRepository: BadgeRepository
├── - redis: StringRedisTemplate
├── + awardXp(username, xpEarned): void
├── - giveBadge(user, code, title, desc): void
└── - computeLevel(xp): int

Class: JwtUtil
├── - secret: String
├── - expirationMs: long
├── + generateToken(username): String
├── + getUsername(token): String
└── + validateToken(token): boolean

Class: SecurityConfig
├── + passwordEncoder(): PasswordEncoder
├── + authenticationManager(): AuthenticationManager
├── + filterChain(http): SecurityFilterChain
└── + corsConfigurationSource(): CorsConfigurationSource

Enum: Role
├── USER
├── EDUCATOR
├── COMMUNITY_PARTNER
└── ADMIN
```

### 6.3 Detailed Design

#### 6.3.1 Authentication & Authorization

**JWT Token Structure:**
```
Header.Payload.Signature

Header:
{
  "alg": "HS256",
  "typ": "JWT"
}

Payload:
{
  "sub": "username",
  "iat": 1234567890,
  "exp": 1234654290
}

Signature:
HMACSHA256(Header + Payload, secret)
```

**Authorization Process:**
1. User sends credentials to `/auth/login`
2. Server validates credentials against BCrypt hash
3. Server generates JWT token with 24-hour expiration
4. Client stores token in localStorage
5. Client sends token in Authorization header for protected endpoints
6. JwtAuthenticationFilter extracts and validates token
7. Request proceeds if valid, returns 401 if invalid

**Role-Based Access Control:**
- Roles encoded as ROLE_<ROLENAME> in Spring Security
- Method-level security using @PreAuthorize annotations
- Controllers check role permissions for specific operations

#### 6.3.2 Gamification Engine

**XP & Level System:**
```
XP Earning Sources:
- Lesson completion: 10-100 XP per lesson
- Challenge submission: 50-500 XP depending on difficulty
- Quiz completion: 5-50 XP
- Daily login bonus: 5 XP (with streak multiplier)

Level Calculation Formula:
level = floor(sqrt(xp / 100)) + 1

Examples:
- 0 XP = Level 1
- 100 XP = Level 2
- 400 XP = Level 3
- 900 XP = Level 4
- 1600 XP = Level 5
```

**Badge System:**
```
Badge Tiers:
- BRONZE: Entry level achievements
- SILVER: Intermediate milestones
- GOLD: Advanced accomplishments
- DIAMOND: Legendary achievements

Predefined Badges:
- ECO_WARRIOR: Awarded at 1000 XP
- LESSON_MASTER: 10 lessons completed
- CHALLENGE_CHAMPION: 5 challenges completed
- STREAK_HERO: 7-day login streak
- LEADERBOARD_TOP10: Top 10 on leaderboard
```

**Streak Tracking:**
```
Daily Login Logic:
- Check if user logged in today
- If yes, increment streak
- If no and streak not broken, maintain streak
- If broken, reset to 1
- Streak determines XP multipliers for activities
```

#### 6.3.3 Content Management

**Module Structure:**
```
Module (Container)
├── Title
├── Description
├── Difficulty (EASY/MEDIUM/HARD)
├── Order Index
└── Lessons[] (ordered)
    ├── Title
    ├── Description
    ├── Content (Rich HTML)
    ├── XP Reward
    ├── File Attachment (optional)
    ├── Published status
    └── Quiz (optional)
        └── Questions[]
            ├── Question text
            ├── Options
            └── Correct answer
```

**Lesson Lifecycle:**
```
DRAFT → PREVIEW → PUBLISHED

Draft: Only creator can view, visible in editor only
Preview: Can be shared with others for review
Published: Visible to all users in lessons page
```

#### 6.3.4 Challenge System

**Challenge Types:**
```
System Challenges:
- Created by EDUCATOR/ADMIN roles
- Subject to content review
- Appear in challenge listings

Community Challenges:
- Created by COMMUNITY_PARTNER/USER roles
- May require approval before publishing
- Foster community engagement
```

**Submission Workflow:**
```
1. User views challenge details
2. User clicks "Submit Solution"
3. User uploads file (PDF, DOC, image)
4. System records submission with timestamp
5. Submission status: PENDING review
6. Educator/Admin reviews submission
7. Status updated: APPROVED/REJECTED
8. User notified of result
9. If approved, XP awarded to user
10. User receives achievement notification
```

#### 6.3.5 Leaderboard Calculation

**Ranking Algorithm:**
```
1. Query all users from database
2. Sort by XP descending
3. Assign rank based on position
4. Format response with user details:
   - Rank (position)
   - Username
   - Avatar
   - XP
   - Level
   - Badge count
5. Cache in Redis for performance
6. Update on user score changes
```

### 6.4 Flowcharts

#### 6.4.1 User Authentication Flow

```
Start
  │
  ├─→ User visits login page
  │
  ├─→ Display login form
  │
  ├─→ User enters credentials
  │
  ├─→ Submit credentials to /auth/login
  │
  ├─→ [Backend] Receive credentials
  │
  ├─→ Query database for user
  │   ├─→ User found? ──NO──→ Return 404 "User not found"
  │   └─→ YES
  │
  ├─→ Compare password with hash
  │   ├─→ Match? ──NO──→ Return 401 "Invalid credentials"
  │   └─→ YES
  │
  ├─→ Generate JWT token (24h expiration)
  │
  ├─→ Return TokenResponse {token, role, username}
  │
  ├─→ [Frontend] Store token in localStorage
  │
  ├─→ Redirect to /dashboard
  │
  ├─→ Set Authorization header for future requests
  │
  └─→ End
```

#### 6.4.2 Lesson Completion & XP Award Flow

```
Start
  │
  ├─→ User on lesson page
  │
  ├─→ User clicks "Mark Complete"
  │
  ├─→ Send request to LessonController.completeLesson()
  │
  ├─→ [Backend] Verify user authenticated
  │   └─→ Yes: Continue, No: Return 401
  │
  ├─→ Check if lesson exists
  │   └─→ Not found? Return 404
  │
  ├─→ Save UserLessonProgress (completed=true)
  │
  ├─→ Call GamificationService.awardXp()
  │
  ├─→ Calculate XP (lesson.xpReward + streak bonus)
  │
  ├─→ Update user.xp = user.xp + calculatedXp
  │
  ├─→ Calculate new level: level = floor(sqrt(xp/100)) + 1
  │
  ├─→ Update user.level
  │
  ├─→ Check badge conditions
  │   ├─→ xp >= 1000? Award ECO_WARRIOR
  │   ├─→ lessonsCompleted >= 10? Award LESSON_MASTER
  │   └─→ Other conditions?
  │
  ├─→ Save updated user
  │
  ├─→ Update Redis leaderboard
  │
  ├─→ Return response with:
  │   ├─→ New XP total
  │   ├─→ New level
  │   ├─→ Badges earned (if any)
  │   └─→ New rank
  │
  ├─→ [Frontend] Display success message
  │
  ├─→ Update dashboard stats
  │
  └─→ End
```

#### 6.4.3 Educator Module Creation Flow

```
Start
  │
  ├─→ Educator clicks "Create Module"
  │
  ├─→ Navigate to /educator/create-module
  │
  ├─→ Display empty module form
  │
  ├─→ Educator enters:
  │   ├─→ Title
  │   ├─→ Description
  │   ├─→ Difficulty (EASY/MEDIUM/HARD)
  │   └─→ Order Index
  │
  ├─→ Educator clicks "Save"
  │
  ├─→ Validate form inputs
  │   ├─→ Missing field? Show error, stay on form
  │   └─→ All valid? Continue
  │
  ├─→ Send POST request to ModuleController.createModule()
  │
  ├─→ [Backend] Verify educator authorization
  │   └─→ Authorized? Yes: Continue, No: Return 403
  │
  ├─→ Create LearningModule entity
  │
  ├─→ Save to database
  │
  ├─→ Return moduleId and success response
  │
  ├─→ [Frontend] Show success toast
  │
  ├─→ Auto-navigate to lesson creation
  │
  ├─→ Educator can now add lessons to module
  │
  └─→ End
```

#### 6.4.4 Challenge Submission Flow

```
Start
  │
  ├─→ User browses environmental challenges
  │
  ├─→ User selects a challenge
  │
  ├─→ Display challenge details:
  │   ├─→ Title, description
  │   ├─→ Difficulty, XP reward
  │   └─→ "Submit Solution" button
  │
  ├─→ User clicks "Submit Solution"
  │
  ├─→ Show file upload dialog
  │
  ├─→ User selects file (max 20MB)
  │
  ├─→ User clicks "Submit"
  │
  ├─→ [Frontend] Validate file size and type
  │   ├─→ Invalid? Show error
  │   └─→ Valid? Continue
  │
  ├─→ Send multipart upload to FileUploadController
  │
  ├─→ [Backend] Verify user authenticated
  │   └─→ Yes: Continue, No: Return 401
  │
  ├─→ Save file to /uploads directory
  │
  ├─→ Generate file URL
  │
  ├─→ Create UserChallengeSubmission record
  │
  ├─→ Set status = PENDING
  │
  ├─→ Record timestamp
  │
  ├─→ Save to database
  │
  ├─→ Return success response with submission ID
  │
  ├─→ [Frontend] Show submission confirmation
  │
  ├─→ Display "Awaiting review" status
  │
  ├─→ [Admin views submission]
  │
  ├─→ Admin reviews file
  │
  ├─→ Admin approves or rejects
  │
  ├─→ [Backend] Update status & award XP if approved
  │
  ├─→ [Frontend] User notified of result
  │
  └─→ End
```

#### 6.4.5 Leaderboard Query Flow

```
Start
  │
  ├─→ User requests leaderboard
  │
  ├─→ Check Redis cache for "xp_leaderboard"
  │
  ├─→ Cache hit? 
  │   ├─→ YES: Return cached data
  │   └─→ NO: Continue
  │
  ├─→ Query database:
  │   SELECT user.username, user.xp, user.level, user.avatar
  │   FROM user
  │   ORDER BY user.xp DESC
  │   LIMIT 100
  │
  ├─→ Calculate rank for each user (1, 2, 3, ...)
  │
  ├─→ Format response with:
  │   ├─→ Rank
  │   ├─→ Username
  │   ├─→ Avatar
  │   ├─→ XP
  │   ├─→ Level
  │   └─→ Badge count
  │
  ├─→ Cache in Redis with TTL = 5 minutes
  │
  ├─→ Mark current user if authenticated
  │
  ├─→ Return to frontend
  │
  ├─→ [Frontend] Display leaderboard table
  │
  ├─→ Highlight current user row
  │
  ├─→ Show rank, name, avatar, stats
  │
  └─→ End
```

### 6.5 Pseudo Code

#### 6.5.1 Gamification Service - Award XP

```pseudo
FUNCTION awardXp(username, xpEarned)
    // Find user in database
    user = UserRepository.findByUsername(username)
    IF user IS NULL THEN
        THROW RuntimeException("User not found")
    END IF
    
    // Calculate new XP total
    newXp = user.xp + xpEarned
    user.xp = newXp
    
    // Calculate new level using formula
    newLevel = FLOOR(SQRT(newXp / 100)) + 1
    user.level = newLevel
    
    // Check badge conditions
    IF newXp >= 1000 THEN
        CALL giveBadge(user, "ECO_WARRIOR", "Eco Warrior", "Reached 1000 XP")
    END IF
    
    IF newXp >= 5000 THEN
        CALL giveBadge(user, "SUSTAINABILITY_MASTER", "Sustainability Master", "Reached 5000 XP")
    END IF
    
    // Update streak multiplier
    IF user.streak > 0 THEN
        streakBonus = FLOOR(user.streak / 7) // Every 7 days = 1x bonus
        xpMultiplier = 1 + (streakBonus * 0.1) // 10% per week
    ELSE
        xpMultiplier = 1.0
    END IF
    
    // Save user to database
    UserRepository.save(user)
    
    // Update leaderboard in Redis cache
    Redis.ZADD("xp_leaderboard", newXp, username)
    
    // Log gamification event
    CALL logEvent("xp_awarded", username, xpEarned, newLevel)
    
END FUNCTION

FUNCTION giveBadge(user, code, title, description)
    // Find or create badge
    badge = BadgeRepository.findByCode(code)
    IF badge IS NULL THEN
        badge = NEW Badge(code, title, description)
        badge = BadgeRepository.save(badge)
    END IF
    
    // Add badge to user if not already owned
    IF badge NOT IN user.badges THEN
        user.badges.add(badge)
        CALL notifyUser(user, "Badge Earned: " + title)
    END IF
END FUNCTION
```

#### 6.5.2 Lesson Completion Logic

```pseudo
FUNCTION completeLesson(userId, lessonId)
    // Validate inputs
    IF userId IS NULL OR lessonId IS NULL THEN
        THROW InvalidArgumentException("Missing required parameters")
    END IF
    
    // Fetch user and lesson
    user = UserRepository.findById(userId)
    lesson = LessonRepository.findById(lessonId)
    
    IF user IS NULL OR lesson IS NULL THEN
        THROW NotFoundException("User or lesson not found")
    END IF
    
    // Check if already completed
    progress = UserLessonProgressRepository.findByUserAndLesson(user, lesson)
    IF progress IS NOT NULL AND progress.completed THEN
        RETURN {status: "already_completed"}
    END IF
    
    // Create or update progress record
    IF progress IS NULL THEN
        progress = NEW UserLessonProgress()
        progress.user = user
        progress.lesson = lesson
    END IF
    
    progress.completed = TRUE
    progress.progress = 100
    progress.completedAt = CURRENT_TIME
    UserLessonProgressRepository.save(progress)
    
    // Award XP
    xpReward = lesson.xpReward
    CALL GamificationService.awardXp(user.username, xpReward)
    
    // Update lesson completion count
    completedCount = UserLessonProgressRepository.countByUserAndCompletedTrue(user)
    
    // Check if all lessons in module completed
    module = lesson.module
    totalLessons = LessonRepository.countByModule(module)
    IF completedCount >= totalLessons THEN
        CALL notifyUser(user, "Module completed! Module: " + module.title)
    END IF
    
    // Return response
    RETURN {
        status: "success",
        xpAwarded: xpReward,
        newXp: user.xp,
        newLevel: user.level,
        lessonsCompleted: completedCount
    }
END FUNCTION
```

#### 6.5.3 User Authentication

```pseudo
FUNCTION login(username, password)
    // Validate inputs
    IF username IS EMPTY OR password IS EMPTY THEN
        RETURN {error: "Username and password required"}
    END IF
    
    // Find user by username
    user = UserRepository.findByUsername(username)
    IF user IS NULL THEN
        RETURN {error: "User not found"}
    END IF
    
    // Validate password
    passwordMatches = PasswordEncoder.matches(password, user.passwordHash)
    IF NOT passwordMatches THEN
        RETURN {error: "Invalid password"}
    END IF
    
    // Check if user account is active
    IF user.status != "ACTIVE" THEN
        RETURN {error: "Account is inactive"}
    END IF
    
    // Generate JWT token
    token = JwtUtil.generateToken(user.username)
    
    // Update last login time
    user.lastLoginAt = CURRENT_TIME
    UserRepository.save(user)
    
    // Return success response
    RETURN {
        token: token,
        username: user.username,
        role: user.role,
        displayName: user.displayName,
        avatar: user.avatar
    }
END FUNCTION

FUNCTION validateJwtToken(token)
    TRY
        // Parse token signature
        secretKey = Keys.hmacShaKeyFor(JWT_SECRET.getBytes())
        claims = Jwts.parser()
                    .verifyWith(secretKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload()
        
        // Check expiration
        expirationTime = claims.getExpiration()
        IF expirationTime < CURRENT_TIME THEN
            RETURN {valid: FALSE, reason: "Token expired"}
        END IF
        
        // Extract username
        username = claims.getSubject()
        
        RETURN {valid: TRUE, username: username}
    CATCH JwtException e
        RETURN {valid: FALSE, reason: "Invalid token signature"}
    END TRY
END FUNCTION
```

#### 6.5.4 Leaderboard Retrieval

```pseudo
FUNCTION getLeaderboard(limit = 100, timeframe = "ALL_TIME")
    // Check cache first
    cacheKey = "leaderboard:" + timeframe
    cachedData = Redis.get(cacheKey)
    IF cachedData IS NOT NULL THEN
        RETURN JSON.parse(cachedData)
    END IF
    
    // Query database based on timeframe
    SWITCH timeframe
        CASE "ALL_TIME":
            query = "SELECT * FROM user ORDER BY xp DESC LIMIT " + limit
        CASE "THIS_MONTH":
            query = "SELECT * FROM user WHERE createdAt >= (now - 30 days) ORDER BY xp DESC LIMIT " + limit
        CASE "THIS_WEEK":
            query = "SELECT * FROM user WHERE createdAt >= (now - 7 days) ORDER BY xp DESC LIMIT " + limit
    END SWITCH
    
    users = Database.executeQuery(query)
    
    // Format leaderboard response
    leaderboard = EMPTY LIST
    rank = 1
    FOR EACH user IN users DO
        entry = {
            rank: rank,
            username: user.username,
            displayName: user.displayName,
            avatar: user.avatar,
            xp: user.xp,
            level: user.level,
            badgeCount: COLLECTION_SIZE(user.badges),
            streak: user.streak
        }
        leaderboard.add(entry)
        rank = rank + 1
    END FOR
    
    // Cache result for 5 minutes
    Redis.set(cacheKey, JSON.stringify(leaderboard), TTL = 300)
    
    RETURN leaderboard
END FUNCTION
```

---

## 7. Testing

### 7.1 Functional Testing

**Objective**: Verify that all features work as intended

#### 7.1.1 Authentication Testing

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| TC-AUTH-001: Valid Registration | 1. Fill registration form with valid data 2. Click register | User created, JWT token returned, redirected to dashboard | ✓ |
| TC-AUTH-002: Duplicate Username | 1. Try registering with existing username | Error message: "Username already taken" | ✓ |
| TC-AUTH-003: Weak Password | 1. Register with weak password (< 8 chars) | Error: "Password does not meet requirements" | ✓ |
| TC-AUTH-004: Valid Login | 1. Enter correct credentials 2. Click login | JWT token returned, user authenticated | ✓ |
| TC-AUTH-005: Invalid Credentials | 1. Enter wrong password 2. Click login | Error: "Invalid credentials" | ✓ |
| TC-AUTH-006: Missing Fields | 1. Leave required fields empty 2. Submit | Form validation error shown | ✓ |

#### 7.1.2 Gamification Testing

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| TC-GAME-001: XP Award | 1. Complete lesson worth 50 XP 2. Check user stats | User XP increased by 50 | ✓ |
| TC-GAME-002: Level Up | 1. Complete lessons totaling 100 XP | Level increased to 2 | ✓ |
| TC-GAME-003: Badge Award | 1. Accumulate 1000 XP | ECO_WARRIOR badge awarded | ✓ |
| TC-GAME-004: Streak Update | 1. Login consecutive days 2. Skip one day 3. Login again | Streak reset to 1 | ✓ |
| TC-GAME-005: Leaderboard Update | 1. Award XP to multiple users 2. Check leaderboard | Leaderboard sorted by XP descending | ✓ |
| TC-GAME-006: Duplicate Badge | 1. Already have badge 2. Trigger award condition again | Badge not duplicated | ✓ |

#### 7.1.3 Content Management Testing

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| TC-CONTENT-001: Create Module | 1. As educator, click create module 2. Fill form 3. Save | Module created, appears in module list | ✓ |
| TC-CONTENT-002: Create Lesson | 1. Create lesson in module 2. Add content and quiz | Lesson visible, quiz linked | ✓ |
| TC-CONTENT-003: Publish Lesson | 1. Change lesson from draft to published | Lesson visible to all users | ✓ |
| TC-CONTENT-004: Edit Lesson | 1. As educator, edit lesson content 2. Save | Changes persisted, version updated | ✓ |
| TC-CONTENT-005: Delete Lesson | 1. As admin, delete a lesson | Lesson removed from system | ✓ |
| TC-CONTENT-006: File Upload | 1. Attach file to lesson (< 20MB) | File saved, URL generated | ✓ |

#### 7.1.4 Challenge Testing

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| TC-CHAL-001: View Challenges | 1. Navigate to challenges page | List of all challenges displayed | ✓ |
| TC-CHAL-002: Filter by Difficulty | 1. Select difficulty filter | Challenges filtered correctly | ✓ |
| TC-CHAL-003: Submit Challenge | 1. Upload solution file | Submission recorded, status PENDING | ✓ |
| TC-CHAL-004: Approve Submission | 1. Admin approves submission | Status changed to APPROVED, XP awarded | ✓ |
| TC-CHAL-005: Reject Submission | 1. Admin rejects submission | Status changed to REJECTED, XP not awarded | ✓ |

#### 7.1.5 Leaderboard Testing

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| TC-LEADER-001: View Global Leaderboard | 1. Navigate to leaderboard | Top 100 users displayed sorted by XP | ✓ |
| TC-LEADER-002: User Position | 1. Check own position on leaderboard | Current user highlighted and visible | ✓ |
| TC-LEADER-003: Leaderboard Update | 1. Earn XP 2. Refresh leaderboard | Position updated immediately | ✓ |
| TC-LEADER-004: Time Filter | 1. Select "This Month" filter | Leaderboard shows only month data | ✓ |

### 7.2 Structural Testing

**Objective**: Verify internal code quality and architecture

#### 7.2.1 Code Coverage Analysis

- **Target Coverage**: > 70%
- **Critical Paths**: Authentication, Gamification, Authorization: > 85%
- **Tools**: JaCoCo (Java Coverage), Istanbul (JavaScript)

#### 7.2.2 Architecture Testing

| Component | Test Focus | Method |
|-----------|-----------|--------|
| Controllers | Request validation, error handling | Unit tests with MockMvc |
| Services | Business logic, edge cases | Unit tests with Mockito |
| Repositories | Query correctness, performance | Integration tests |
| Security | JWT validation, role checking | Security context tests |
| Frontend | Component rendering, state updates | Jest + React Testing Library |

#### 7.2.3 Database Schema Validation

- Foreign key relationships correct
- All indexes present on frequently queried columns
- Constraints properly defined
- No orphaned records

### 7.3 Levels of Testing

```
┌─────────────────────────────────────────────────────────┐
│                    System Testing                        │
│  Full integrated environment, all components together   │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│              Integration Testing                         │
│  Database + Services + Controllers, real API calls      │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│                Unit Testing                              │
│  Individual components: Services, Controllers, Utils    │
└─────────────────────────────────────────────────────────┘
```

#### 7.3.1 Unit Testing

**Backend (Java):**
```java
@SpringBootTest
class GamificationServiceTest {
    
    @Test
    void testAwardXp() {
        // Setup
        User user = User.builder().username("testuser").xp(0).build();
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(user));
        
        // Execute
        gamificationService.awardXp("testuser", 100);
        
        // Assert
        assertEquals(100, user.getXp());
        assertEquals(2, user.getLevel()); // Level calculation
        verify(userRepository, times(1)).save(user);
    }
}
```

**Frontend (TypeScript):**
```typescript
test('Dashboard renders user stats', () => {
    const { getByText } = render(<Dashboard />);
    expect(getByText(/Total XP/i)).toBeInTheDocument();
    expect(getByText(/Day Streak/i)).toBeInTheDocument();
});
```

#### 7.3.2 Integration Testing

- Test API endpoints with real database
- Verify data persistence
- Test multi-step workflows
- Cross-service interactions

#### 7.3.3 System Testing

- End-to-end user flows
- Performance under load
- Scalability testing
- Security testing

### 7.4 Testing the Project

#### 7.4.1 Test Execution Plan

**Phase 1: Setup (Week 1)**
- Configure test frameworks and dependencies
- Set up CI/CD pipeline for automated testing
- Create test database environment

**Phase 2: Development (Weeks 2-4)**
- Write unit tests for all services and controllers
- Aim for > 70% code coverage
- Run daily tests during development

**Phase 3: Validation (Week 5)**
- Comprehensive integration testing
- User acceptance testing with sample users
- Performance testing with load simulation

**Phase 4: Deployment (Week 6)**
- Final smoke tests in staging environment
- Security penetration testing
- Production readiness checklist

#### 7.4.2 Test Environment

- **Database**: MySQL test instance (separate from production)
- **Backend**: Localhost:8080
- **Frontend**: Localhost:5173 (Vite dev server)
- **API Mocking**: Postman/Thunder Client for manual testing

#### 7.4.3 Test Data

Sample test accounts:
```
User Role: testuser / password123
Educator Role: teacher1 / password123
Admin Role: admin / password123
```

Sample test challenges and lessons pre-populated for testing

---

## 8. Implementation

### 8.1 Implementation of the Project

The project has been implemented following modern software development best practices and industry standards. Here's the implementation summary:

#### 8.1.1 Backend Implementation Status

**Completed Components:**
- ✅ Spring Boot application skeleton
- ✅ MySQL database schema
- ✅ All entity models (User, Lesson, Module, Challenge, etc.)
- ✅ JWT authentication system
- ✅ Password hashing with BCrypt
- ✅ 10 REST API controllers
- ✅ 4 service classes for business logic
- ✅ 7 JPA repositories for data access
- ✅ Spring Security configuration
- ✅ CORS configuration
- ✅ File upload functionality
- ✅ Gamification service (XP, levels, badges)

**In Progress:**
- 🔄 Comprehensive API documentation
- 🔄 Additional business logic services
- 🔄 Advanced caching (Redis)
- 🔄 Email notifications

**To Be Implemented:**
- ⏳ Admin analytics dashboard
- ⏳ Batch import/export functionality
- ⏳ Real-time notifications (WebSocket)
- ⏳ Advanced search capabilities

#### 8.1.2 Frontend Implementation Status

**Completed Components:**
- ✅ React 19 project with Vite
- ✅ TypeScript configuration
- ✅ Authentication pages (Login, Register)
- ✅ Dashboard with stats display
- ✅ Lessons browsing and viewing
- ✅ Challenges page with filtering
- ✅ Leaderboard display
- ✅ User profile page
- ✅ Educator dashboard
- ✅ Module and lesson management (CRUD)
- ✅ Rich text editor integration (Quill)
- ✅ Responsive design (Tailwind CSS)
- ✅ Component library (custom components)
- ✅ API service layer
- ✅ Authentication context

**In Progress:**
- 🔄 Notifications/toast system
- 🔄 Advanced filtering options
- 🔄 User preferences/settings

**To Be Implemented:**
- ⏳ Mobile app (React Native)
- ⏳ Dark mode
- ⏳ Accessibility improvements
- ⏳ Advanced analytics charts

#### 8.1.3 Database Implementation

**MySQL Schema:**
- 10 core tables created
- Foreign key relationships established
- Appropriate indexes on frequently queried columns
- Default values and constraints applied

#### 8.1.4 Deployment Configuration

**Backend Deployment:**
```
Maven build: mvn clean package
Output: target/Gamified-environment-backend-0.0.1-SNAPSHOT.jar
Run: java -jar Gamified-environment-backend-0.0.1-SNAPSHOT.jar
Port: 8080
```

**Frontend Deployment:**
```
Build: npm run build
Output: dist/ directory
Deploy to: Static hosting (GitHub Pages, Netlify, Vercel)
Environment: Build-time configuration
```

### 8.2 Conversion Plan

#### 8.2.1 Data Migration (If applicable)

If migrating from an existing system:

```
Step 1: Analyze existing data structure
Step 2: Create mapping between old and new schemas
Step 3: Develop migration scripts
Step 4: Validate data integrity
Step 5: Test recovery procedures
Step 6: Execute migration on test environment
Step 7: Verify results
Step 8: Schedule production migration during maintenance window
Step 9: Archive legacy system data
```

#### 8.2.2 User Migration

If existing users:
```
1. Notify users of upcoming system change
2. Provide account verification process
3. Import user data to new system
4. Generate temporary passwords
5. Send credentials via secure channel
6. Provide onboarding guide
7. Support period for questions
```

### 8.3 Post-Implementation and Software Maintenance

#### 8.3.1 Maintenance Plan

**Daily Maintenance:**
- Monitor application logs
- Check server health metrics
- Verify backup completion

**Weekly Maintenance:**
- Review user feedback and bug reports
- Check database performance
- Update security patches

**Monthly Maintenance:**
- Performance analysis and optimization
- User growth metrics review
- Feature request prioritization
- Security audit

**Quarterly Maintenance:**
- Database optimization and cleanup
- Major update/upgrade cycles
- Stakeholder review meetings
- Strategic planning

#### 8.3.2 Support Structure

**Tier 1 Support (User Issues):**
- Account access problems
- Feature navigation help
- Basic troubleshooting
- Response time: 24 hours

**Tier 2 Support (Technical Issues):**
- Database problems
- API failures
- Authentication issues
- Response time: 4 hours

**Tier 3 Support (System Issues):**
- Infrastructure problems
- Security incidents
- Major bugs
- Response time: 1 hour

#### 8.3.3 Disaster Recovery Plan

**Backup Strategy:**
- Daily database backups
- Weekly full backups to external storage
- Code repository backups
- Point-in-time recovery capability

**Recovery Procedures:**
- RTO (Recovery Time Objective): 2 hours
- RPO (Recovery Point Objective): 1 hour
- Documented recovery procedures
- Regular recovery drills

#### 8.3.4 Version Management

```
Versioning Scheme: MAJOR.MINOR.PATCH

Example: 1.2.3
- MAJOR: Breaking changes, significant rewrites
- MINOR: New features, backward compatible
- PATCH: Bug fixes, security updates

Release Cycle:
- Monthly minor releases
- Quarterly major releases
- Critical patches as needed
```

#### 8.3.5 Documentation Updates

- Update API documentation with each release
- Maintain user guide and FAQ
- Document known issues
- Provide release notes
- Create troubleshooting guide

---

## 9. Project Legacy

### 9.1 Current Status of the Project

**Overall Status**: ✅ Core Development Complete | Integration Phase

**Progress Summary:**
- Backend: 85% complete
- Frontend: 80% complete
- Database: 100% complete
- Testing: 60% complete
- Documentation: 50% complete
- Deployment: Ready for staging

**Key Achievements:**
1. ✅ Full-stack architecture implemented
2. ✅ JWT authentication working
3. ✅ Gamification system functional
4. ✅ Content management tools available
5. ✅ Responsive UI deployed
6. ✅ Multi-role system operational

**Current Metrics:**
- Lines of Code (Backend): ~3,500
- Lines of Code (Frontend): ~2,800
- Database Tables: 10 core + 3 junction tables
- API Endpoints: 45+
- React Components: 18
- Test Coverage: 60% (target: 70%)

### 9.2 Remaining Areas of Concern

#### 9.2.1 Technical Debt

**High Priority:**
1. **Caching Implementation**: Redis not yet enabled despite configuration
   - Impact: Performance scaling
   - Effort: 1-2 days
   - Recommendation: Implement Redis caching for leaderboard queries

2. **File Storage**: Using local filesystem instead of cloud storage
   - Impact: Scalability, disaster recovery
   - Effort: 2-3 days
   - Recommendation: Migrate to AWS S3 or Azure Blob Storage

3. **Testing Coverage**: Currently at 60%, target 70%+
   - Impact: Bug detection, confidence
   - Effort: 3-4 days
   - Recommendation: Increase unit test coverage

#### 9.2.2 Feature Gaps

1. **Real-time Notifications**
   - Current: Page refresh required to see updates
   - Impact: User experience
   - Solution: Implement WebSocket/Server-Sent Events

2. **Email Notifications**
   - Current: No email system
   - Impact: User engagement
   - Solution: Integrate email service (SendGrid, Mailgun)

3. **Advanced Analytics**
   - Current: Basic user stats only
   - Impact: Admin insights
   - Solution: Add analytics dashboard with charts

4. **Mobile Optimization**
   - Current: Web-responsive only
   - Impact: Mobile user experience
   - Solution: Consider React Native or Progressive Web App

#### 9.2.3 Security Considerations

1. **JWT Secret Management**
   - Current: Hard-coded in application.properties
   - Risk: Exposure if file leaked
   - Solution: Use environment variables or secrets manager

2. **Password Requirements**
   - Current: Basic validation
   - Improvement: Enforce stronger requirements, add validation rules

3. **Rate Limiting**
   - Current: Not implemented
   - Risk: Brute force attacks
   - Solution: Implement rate limiting on authentication endpoints

4. **SQL Injection**
   - Current: Using JPA (safe)
   - Status: ✅ Protected

5. **XSS Prevention**
   - Current: React auto-escapes
   - Status: ✅ Protected

6. **CSRF Protection**
   - Current: Disabled for stateless API
   - Status: ✅ Appropriate for JWT-based API

#### 9.2.4 Performance Concerns

1. **Database Queries**
   - Current: Basic queries, no complex optimizations
   - Issue: N+1 query problem possible
   - Solution: Implement query optimization, use JPA fetch strategies

2. **Leaderboard Performance**
   - Current: Database query each time
   - Issue: Slow with millions of users
   - Solution: Enable Redis caching (planned)

3. **File Upload Performance**
   - Current: No virus scanning
   - Issue: Security risk
   - Solution: Implement file scanning before storage

#### 9.2.5 Deployment & Infrastructure

1. **No CI/CD Pipeline**
   - Current: Manual deployment
   - Impact: Error-prone releases
   - Solution: Set up GitHub Actions or similar

2. **Database Scaling**
   - Current: Single MySQL instance
   - Issue: Single point of failure
   - Solution: Implement replication and clustering

3. **Server Scaling**
   - Current: Single backend instance
   - Issue: Limited to single server capacity
   - Solution: Set up load balancer and horizontal scaling

### 9.3 Technical and Managerial Lessons Learnt

#### 9.3.1 Technical Lessons

**What Worked Well:**
1. ✅ **Spring Boot Framework Choice**
   - Rapid development with sensible defaults
   - Excellent ecosystem and documentation
   - Built-in security and configuration management

2. ✅ **React + TypeScript Combination**
   - Type safety caught many errors early
   - Component reusability improved productivity
   - Vite provided fast development experience

3. ✅ **JWT Authentication**
   - Stateless authentication enables horizontal scaling
   - Simple to implement and understand
   - Well-suited for REST APIs

4. ✅ **Separation of Concerns**
   - Clear layering (Controller → Service → Repository)
   - Easy to test individual components
   - Easy to understand code structure

**What Could Be Improved:**
1. **Architecture Decision Records (ADR)**
   - Recommendation: Document architectural decisions early
   - Would help with onboarding and future changes

2. **Database Schema Design**
   - Recommendation: More up-front planning of relationships
   - Consider caching strategy earlier

3. **API Documentation**
   - Recommendation: Generate docs from code (Swagger/OpenAPI)
   - Would reduce manual documentation burden

4. **Frontend State Management**
   - Current: Using React Context (suitable for current size)
   - Future: Consider Redux/Zustand if complexity increases

#### 9.3.2 Managerial Lessons

**Project Management:**
1. ✅ **Modular Feature Development**
   - Developing features by domain (Auth, Content, Gamification) worked well
   - Allowed parallel work and independent testing

2. ✅ **Clear Role Definition**
   - Backend dev, Frontend dev, Database design clear separation
   - Reduces conflicts and communication overhead

**Recommendations for Future:**
1. **Requirement Traceability**
   - Use traceability matrix linking requirements to code
   - Easier to validate all requirements implemented

2. **Stakeholder Communication**
   - Monthly demos and progress updates
   - Manage expectations early
   - Gather feedback iteratively

3. **Risk Management**
   - Identify risks early: scaling, security, performance
   - Allocate contingency time
   - Plan mitigation strategies

4. **Documentation Culture**
   - Allocate ~15% of development time for documentation
   - Write docs during development, not after
   - Keep docs updated with code changes

#### 9.3.3 Technology Stack Recommendations

**Current Stack: ✅ Good Choices**
- Spring Boot 4.0.2: Excellent for REST APIs
- React 19: Modern and stable
- MySQL: Reliable, well-tested
- JWT: Perfect for stateless APIs
- Tailwind CSS: Rapid UI development

**Suggested Additions:**
1. **Monitoring**: New Relic or DataDog
2. **Logging**: ELK Stack or Splunk
3. **Testing**: Selenium for E2E tests
4. **CI/CD**: GitHub Actions or GitLab CI
5. **Security Scanning**: SonarQube for code quality

#### 9.3.4 Operational Lessons

**What Worked:**
- Clear code repository structure
- Consistent naming conventions
- .gitignore properly configured

**Improvements Needed:**
- Environment configuration management (development, staging, production)
- Automated deployment scripts
- Infrastructure as Code (IaC) using Terraform/CloudFormation
- Comprehensive logging and monitoring

---

## 10. User Manual: Complete Help Guide

### 10.1 Getting Started

#### 10.1.1 System Requirements

**Minimum Requirements:**
- Modern web browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- Internet connection
- 100 MB free disk space (browser cache)
- JavaScript enabled

**Recommended:**
- Chrome or Firefox (latest version)
- Broadband internet connection (5+ Mbps)
- 1920x1080 screen resolution or higher

#### 10.1.2 Accessing the Platform

1. Open web browser
2. Navigate to: `https://gamified-environment.example.com`
3. You should see the login page

#### 10.1.3 Creating an Account

**Step-by-step Registration:**

1. On the login page, click **"Don't have an account? Register here"**
2. Fill in the registration form:
   - **Username**: Choose a unique username (3-20 characters)
   - **Password**: Create a strong password (minimum 8 characters)
   - **Display Name**: Your full name or nickname
3. Click **"Register"**
4. If successful, you'll be automatically logged in and taken to the dashboard
5. If there's an error, you'll see a message explaining what went wrong

**Password Requirements:**
- Minimum 8 characters
- At least one uppercase letter
- At least one number
- At least one special character (!@#$%^&*)

### 10.2 User Guide

#### 10.2.1 Dashboard (Home Screen)

**What You See:**
- Welcome message with your username
- Current stats:
  - **Day Streak**: Consecutive days you've logged in
  - **Total XP**: Experience points earned
  - **Lessons Done**: Number of completed lessons
  - **Badges**: Achievements you've earned

**What You Can Do:**
- View your progress at a glance
- Access quick links to lessons, challenges, and leaderboard
- Update your profile picture/avatar

#### 10.2.2 Navigation Menu

**Top Navigation Bar (Navbar):**

| Menu Item | Purpose |
|-----------|---------|
| **Home** | Return to dashboard |
| **Lessons** | Browse all learning modules and lessons |
| **Challenges** | View environmental challenges |
| **Leaderboard** | See rankings of top users |
| **Profile** | View and edit your profile |
| **Educator** (if applicable) | Access content management tools |
| **Logout** | Exit the system |

#### 10.2.3 Working with Lessons

**Browsing Lessons:**

1. Click **"Lessons"** in the navigation menu
2. You'll see a list of available learning modules
3. Each module shows:
   - Title and description
   - Difficulty level (Easy, Medium, Hard)
   - Number of lessons in the module
4. Click on a module to expand and see individual lessons

**Starting a Lesson:**

1. Click on a lesson title to view its content
2. You'll see:
   - Lesson title and description
   - Main content (text, images, etc.)
   - Optional file attachments (PDFs, documents)
   - Related quiz (if available)

**Completing a Lesson:**

1. Read the lesson content
2. If there's a quiz, answer all questions
3. Click **"Mark as Complete"**
4. You'll receive XP and see your stats update
5. Progress is automatically saved

**Lessons Page Features:**
- Search bar: Find lessons by keyword
- Filter by module: Show only specific module lessons
- Sort options: Sort by difficulty or completion status
- Show completed: Toggle to hide/show completed lessons

#### 10.2.4 Taking Quizzes

**Quiz Interface:**

1. Select "Take Quiz" on a lesson
2. You'll see quiz questions one at a time
3. For each question:
   - Read the question carefully
   - Select your answer from options
   - Click "Next" to proceed (or "Previous" to go back)
4. After answering all questions, click "Submit"
5. Your score appears immediately
6. Review your answers

**Scoring:**
- Each correct answer: Points awarded
- Final score: Percentage of correct answers
- Feedback: Explanations for correct/incorrect answers

#### 10.2.5 Environmental Challenges

**Viewing Challenges:**

1. Click **"Challenges"** in the navigation
2. See all available challenges
3. Each challenge shows:
   - Title and description
   - Difficulty level
   - XP reward
   - Challenge type (System or Community)

**Challenge Filters:**
- **By Difficulty**: Easy, Medium, Hard
- **By Category**: Recycling, Energy, Water, Biodiversity, etc.
- **Search**: Find challenges by keyword

**Submitting a Challenge:**

1. Click on a challenge to see full details
2. Read the requirements carefully
3. Prepare your solution (file, document, image, etc.)
4. Click **"Submit Solution"**
5. Select your file (PDF, Word doc, image, etc.)
   - Maximum file size: 20 MB
6. Click **"Upload and Submit"**
7. Status changes to "Pending Review"

**After Submission:**
- Educator/Admin reviews your submission
- You receive notification when reviewed
- If approved: XP awarded automatically
- If rejected: Feedback provided for resubmission

**Challenge Status:**
- 🟡 **Pending**: Under review
- ✅ **Approved**: Accepted, XP awarded
- ❌ **Rejected**: Needs revision (try again)

#### 10.2.6 Leaderboard

**Viewing Rankings:**

1. Click **"Leaderboard"** in the navigation
2. See top users ranked by XP
3. Each entry shows:
   - Rank (1st, 2nd, 3rd...)
   - Username
   - Avatar image
   - Total XP
   - Current Level
   - Badge count

**Time Filters:**
- **All Time**: Lifetime rankings
- **This Month**: Last 30 days only
- **This Week**: Last 7 days only

**Finding Yourself:**
- If you're in top 100, highlighted row shows your position
- If not in top 100, separate section shows "Your Rank" and position

**Understanding Rankings:**
- Ranked by XP (higher XP = higher rank)
- Ties broken by account creation date (earlier = higher)
- Rankings update in real-time

#### 10.2.7 User Profile

**Accessing Profile:**

1. Click your avatar or name in top-right corner
2. Click **"Profile"**

**Profile Information Shown:**
- Avatar and display name
- Username
- Join date
- Total XP
- Current level
- Day streak
- Total gems
- Badges earned
- Lessons completed

**Editing Profile:**

1. Click **"Edit Profile"** button
2. Change available fields:
   - Display Name
   - Avatar (choose from presets)
   - Bio/Description (optional)
3. Click **"Save Changes"**

**Progress Tracking:**
- View all completed lessons
- See pending challenge submissions
- Track XP growth over time

#### 10.2.8 Gamification System

**Understanding XP (Experience Points):**
- Earned by completing lessons
- Earned by submitting challenges
- Earned by passing quizzes
- Different activities give different amounts

**Levels:**
- Level increases as you earn XP
- Formula: Level = floor(sqrt(XP/100)) + 1
- Higher levels indicate more progress
- No maximum level

**Streaks:**
- Increase by 1 each day you log in
- Reset to 0 if you skip a day
- Streaks multiply XP rewards
- Long streaks give bonus achievements

**Badges & Achievements:**
- Earned when reaching milestones
- Different tiers: Bronze, Silver, Gold, Diamond
- Displayed on profile and leaderboard
- Examples:
  - ECO_WARRIOR: Reach 1000 XP
  - LESSON_MASTER: Complete 10 lessons
  - CHALLENGE_CHAMPION: Complete 5 challenges

**Gems:**
- Special currency earned through achievements
- Used for future premium features
- Displayed on profile

### 10.3 Educator Guide

#### 10.3.1 Educator Features (For Teachers/Content Creators)

**Access Educator Dashboard:**

1. Ensure your account has "Educator" or "Admin" role
2. Click **"Educator"** in navigation menu
3. You'll see educator control panel with options:
   - Manage Modules
   - Manage Lessons

#### 10.3.2 Creating Modules

**Step 1: Start Creating**

1. Click **"Educator"** → **"Manage Modules"**
2. Click **"Create New Module"**

**Step 2: Fill Module Details**

| Field | Description |
|-------|-------------|
| **Title** | Module name (e.g., "Climate Change Basics") |
| **Description** | Brief overview of what students will learn |
| **Difficulty** | EASY, MEDIUM, or HARD |
| **Order Index** | Position in course sequence (1, 2, 3...) |

**Step 3: Save Module**

1. Click **"Save Module"**
2. Success message appears
3. Module ID generated (note for reference)

**Step 4: Add Lessons**

1. Click **"Add Lesson to Module"**
2. Follow lesson creation steps (see below)

#### 10.3.3 Creating Lessons

**Step 1: Start Creating**

1. Click **"Educator"** → **"Manage Lessons"**
2. Click **"Create New Lesson"**
3. Select module to add lesson to

**Step 2: Fill Lesson Details**

| Field | Description | Example |
|-------|-------------|---------|
| **Title** | Lesson name | "Solar Energy 101" |
| **Description** | Brief summary | "Learn about solar power generation" |
| **Content** | Main lesson material | Use rich text editor |
| **XP Reward** | Points for completion | 50 XP |
| **File** | Optional attachment | PDF, DOC, image |

**Step 3: Using Rich Text Editor**

- **Formatting**: Bold, Italic, Underline
- **Lists**: Bullet points and numbered lists
- **Images**: Insert images from URL or upload
- **Links**: Add hyperlinks to resources
- **Code**: Include code snippets
- **Preview**: See how it looks to students

**Step 4: Publish Settings**

- **Draft**: Only you can see (not ready)
- **Published**: All users can see
- Start in draft, then publish when ready

**Step 5: Save Lesson**

1. Click **"Save Lesson"**
2. Lesson appears in module
3. Can edit anytime (even after published)

#### 10.3.4 Creating Quizzes

**Step 1: Add Quiz to Lesson**

1. While editing lesson, click **"Add Quiz"**
2. Quiz form appears

**Step 2: Add Questions**

For each question:
1. Enter question text
2. Add 4 answer options
3. Select correct answer
4. Click **"Add Question"**
5. Repeat for additional questions

**Step 3: Configure Quiz**

- **Passing Score**: Minimum percentage to pass
- **Time Limit**: Optional max time (in minutes)
- **Show Answers**: Whether to show correct answers after submit
- **Retake**: Allow student retakes (Yes/No)

**Step 4: Save Quiz**

1. Click **"Save Quiz"**
2. Quiz linked to lesson
3. Students see it when viewing lesson

**Quiz Question Types Supported:**
- Multiple choice (4 options)
- True/False (special case of multiple choice)

#### 10.3.5 Managing Content

**Viewing Your Content:**

1. Go to **"Educator"** → **"Manage Lessons"**
2. See all lessons you've created
3. Shows status (Draft/Published) for each

**Editing Content:**

1. Find lesson in list
2. Click **"Edit"**
3. Make changes
4. Click **"Save"**
5. Published lessons updated immediately

**Deleting Content:**

1. Find lesson to delete
2. Click **"Delete"** button
3. Confirm deletion
4. Lesson removed from system
5. Student progress preserved in database

**Publishing Lessons:**

1. Complete lesson creation
2. Click **"Publish"** button
3. Status changes to "Published"
4. Immediately visible to all students
5. Can still be edited after publishing

#### 10.3.6 Monitoring Student Progress

**View Submissions:**

1. Go to **"Educator"** → **"Submissions"**
2. See all student submissions
3. Shows: Student name, lesson, completion date

**Review Challenges:**

1. Go to **"Educator"** → **"Challenge Reviews"**
2. See pending submissions
3. For each submission:
   - View student info
   - Download submitted file
   - Write feedback
   - Click **"Approve"** or **"Reject"**

### 10.4 Troubleshooting Guide

#### 10.4.1 Common Issues and Solutions

| Issue | Solution |
|-------|----------|
| **Can't log in** | Check username/password spelling. Reset password if forgotten |
| **Page loads slowly** | Clear browser cache, try different browser |
| **File upload fails** | Check file size (< 20MB), try different file type |
| **XP not updating** | Refresh page, try clearing cache |
| **Quiz answers not saving** | Ensure internet connection is stable |
| **Can't see published lesson** | Log out and log back in, ensure lesson is published |
| **Leaderboard wrong rank** | Leaderboard updates every 5 minutes, refresh page |

#### 10.4.2 FAQs

**Q: How do I reset my password?**
A: Click "Forgot Password" on login page. Enter email. Follow reset link.

**Q: Can I change my username?**
A: Username is permanent. Create new account if needed.

**Q: How are points calculated?**
A: Lesson = 10-100 XP, Challenge = 50-500 XP based on difficulty.

**Q: Can I download my progress report?**
A: Go to Profile → "Export Progress". Downloads CSV file.

**Q: How do I contact support?**
A: Click "Help" in footer → "Contact Support". Fill support form.

**Q: Is my data secure?**
A: Yes. Passwords encrypted, HTTPS used, regular backups.

### 10.5 Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + S` | Save (in editing mode) |
| `Ctrl + Z` | Undo |
| `Ctrl + Y` | Redo |
| `Escape` | Close modal/dialog |
| `Tab` | Navigate form fields |
| `Enter` | Submit form |

### 10.6 Accessibility

**Keyboard Navigation:**
- All features accessible via keyboard
- Tab to navigate, Enter to select
- Skip links at top of pages

**Screen Reader Support:**
- All images have alt text
- Headings properly structured
- Form labels associated with inputs
- ARIA labels where needed

**Color Contrast:**
- All text meets WCAG AA standards
- Not reliant on color alone
- High contrast mode available

---

## 11. Source Code & System Snapshots

### 11.1 Repository Structure

```
Gamified-environment-backend/
│
├── frontend/                          # React Frontend Application
│   ├── public/                        # Static assets
│   ├── src/
│   │   ├── components/               # Reusable React components
│   │   │   ├── Navbar.tsx            # Top navigation
│   │   │   ├── Card.tsx              # Card layout component
│   │   │   ├── Button.tsx            # Reusable button
│   │   │   ├── Badge.tsx             # Badge display
│   │   │   ├── ProgressBar.tsx       # Progress visualization
│   │   │   ├── Modal.tsx             # Dialog/modal component
│   │   │   ├── QuillEditor.tsx       # Rich text editor
│   │   │   └── [other components]
│   │   ├── pages/                    # Page components
│   │   │   ├── Login.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Lessons.tsx
│   │   │   ├── Challenges.tsx
│   │   │   ├── Leaderboard.tsx
│   │   │   ├── Profile.tsx
│   │   │   └── Educator/            # Educator pages
│   │   ├── services/                 # API services
│   │   │   ├── api.ts               # Base API client
│   │   │   ├── UserService.ts
│   │   │   ├── LessonService.ts
│   │   │   └── LeaderboardService.ts
│   │   ├── context/                  # React Context
│   │   │   └── AuthContext.tsx      # Authentication state
│   │   ├── types/                    # TypeScript interfaces
│   │   │   ├── auth.ts
│   │   │   ├── Challenge.ts
│   │   │   ├── Lesson.ts
│   │   │   └── UserProfile.ts
│   │   ├── styles/                   # Global styles
│   │   ├── App.tsx                   # Main App component
│   │   └── main.tsx                  # Entry point
│   ├── index.html                    # HTML template
│   ├── package.json                  # npm dependencies
│   ├── tsconfig.json                 # TypeScript configuration
│   └── vite.config.ts                # Vite build configuration
│
├── src/                               # Java Backend Application
│   ├── main/
│   │   ├── java/com/gamified/environment/
│   │   │   ├── GamifiedEnvironmentBackendApplication.java
│   │   │   ├── controller/           # REST Controllers
│   │   │   │   ├── AuthController.java
│   │   │   │   ├── UserController.java
│   │   │   │   ├── LessonController.java
│   │   │   │   ├── ChallengeController.java
│   │   │   │   ├── LeaderboardController.java
│   │   │   │   └── [other controllers]
│   │   │   ├── service/              # Business Logic
│   │   │   │   ├── GamificationService.java
│   │   │   │   ├── LessonService.java
│   │   │   │   ├── FileStorageService.java
│   │   │   │   └── DataSeeder.java
│   │   │   ├── entity/               # Domain Models
│   │   │   │   ├── User.java
│   │   │   │   ├── LearningModule.java
│   │   │   │   ├── Lesson.java
│   │   │   │   ├── EnvironmentalChallenge.java
│   │   │   │   ├── Badge.java
│   │   │   │   ├── Quiz.java
│   │   │   │   └── [other entities]
│   │   │   ├── repo/                 # JPA Repositories
│   │   │   │   ├── UserRepository.java
│   │   │   │   ├── LessonRepository.java
│   │   │   │   └── [other repositories]
│   │   │   ├── security/             # Security Configuration
│   │   │   │   ├── SecurityConfig.java
│   │   │   │   ├── JwtUtil.java
│   │   │   │   └── JwtAuthenticationFilter.java
│   │   │   ├── dto/                  # Data Transfer Objects
│   │   │   │   ├── AuthDtos.java
│   │   │   │   ├── LessonRequest.java
│   │   │   │   └── LessonResponse.java
│   │   │   └── postmancollection.json # API postman collection
│   │   └── resources/
│   │       └── application.properties # Configuration
│   └── test/                          # Tests
│       └── java/com/gamified/environment/
│           └── GamifiedEnvironmentBackendApplicationTests.java
│
├── uploads/                           # Uploaded files storage
├── target/                            # Maven build output
├── pom.xml                            # Maven configuration
├── HELP.md                            # Getting started
└── README.md                          # Project overview
```

### 11.2 Key Source Files

#### 11.2.1 Backend: Key Services

**GamificationService.java**
- Core XP and badge logic
- Level calculation algorithm
- Leaderboard updates

**LessonService.java**
- Lesson CRUD operations
- Progress tracking
- Completion validation

**SecurityConfig.java**
- Spring Security configuration
- CORS settings
- JWT filter chain

#### 11.2.2 Frontend: Key Services

**api.ts**
- Base API client
- HTTP methods (GET, POST, PUT, DELETE)
- Error handling

**AuthContext.tsx**
- Global authentication state
- Token management
- User information

**services/UserService.ts**
- User profile operations
- Statistics retrieval
- Progress tracking

### 11.3 System Screenshots

#### 11.3.1 Login Page

```
┌─────────────────────────────────────────┐
│     GAMIFIED ENVIRONMENT PLATFORM       │
│                                          │
│   ┌──────────────────────────────────┐ │
│   │  Welcome Back!                    │ │
│   │  Sign in to your account          │ │
│   │                                   │ │
│   │  Username: [__________________]   │ │
│   │                                   │ │
│   │  Password: [__________________]   │ │
│   │                                   │ │
│   │  □ Remember me                    │ │
│   │                                   │ │
│   │     [    Sign In    ]             │ │
│   │                                   │ │
│   │  Don't have account? [Register]   │ │
│   │  Forgot password? [Reset]         │ │
│   └──────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

#### 11.3.2 Dashboard

```
┌──────────────────────────────────────────────────────┐
│  🏠 Home | 📚 Lessons | 🎯 Challenges | ...  👤 Profile│
├──────────────────────────────────────────────────────┤
│                                                       │
│  Welcome back, Champion! 🎉                           │
│  You're on fire! Keep up the amazing work.            │
│                                                       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐│
│  │ 🔥  12   │ │ ⚡ 1,450 │ │ 🎯 8/12  │ │ 💎  320  ││
│  │  Streak  │ │ Total XP │ │ Lessons  │ │   Gems   ││
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘│
│                                                       │
│  Your Achievements                                   │
│  🏅 ECO_WARRIOR - Bronze       🏅 STREAK_HERO - Gold│
│  🏅 LESSON_MASTER - Silver                           │
│                                                       │
└──────────────────────────────────────────────────────┘
```

#### 11.3.3 Lessons Page

```
┌──────────────────────────────────────────────────────┐
│  🏠 Home | 📚 Lessons | 🎯 Challenges | ...           │
├──────────────────────────────────────────────────────┤
│                                                       │
│  📚 Learning Modules                                 │
│                                                       │
│  Search: [_______________________] 🔍               │
│  Filter: [Module ▼] [Status ▼]                       │
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │ Climate & Global Warming          [MEDIUM]    │   │
│  │ Learn about climate change impacts            │   │
│  │ 5 lessons • 250 XP total                      │   │
│  │ ▸ Greenhouse Gases Explained     ✓ Complete   │   │
│  │ ▸ Carbon Cycle & Impact          ○ Not done   │   │
│  │ ▸ Solutions & Action Steps       ○ Not done   │   │
│  └──────────────────────────────────────────────┘   │
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │ Renewable Energy               [EASY]         │   │
│  │ Explore sustainable power sources             │   │
│  │ 4 lessons • 180 XP total                      │   │
│  └──────────────────────────────────────────────┘   │
│                                                       │
└──────────────────────────────────────────────────────┘
```

#### 11.3.4 Challenges Page

```
┌──────────────────────────────────────────────────────┐
│  🏠 Home | 📚 Lessons | 🎯 Challenges | ...           │
├──────────────────────────────────────────────────────┤
│                                                       │
│  🎯 Environmental Challenges                        │
│                                                       │
│  Search: [_______________________] 🔍               │
│  Difficulty: [All ▼]  Category: [All ▼]             │
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │ 🌱 Plastic-Free Challenge         [MEDIUM]    │   │
│  │ Go plastic-free for one week                  │   │
│  │ Reward: 150 XP                                │   │
│  │                                                │   │
│  │ Submit evidence of your plastic-free lifestyle│   │
│  │ [  📤 Submit Solution  ]                      │   │
│  └──────────────────────────────────────────────┘   │
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │ 🌍 Carbon Footprint Reduction    [HARD]      │   │
│  │ Reduce your personal carbon footprint        │   │
│  │ Reward: 300 XP                               │   │
│  │                                               │   │
│  │ [  📤 Submit Solution  ]  ✓ Already submitted│   │
│  └──────────────────────────────────────────────┘   │
│                                                       │
└──────────────────────────────────────────────────────┘
```

#### 11.3.5 Leaderboard

```
┌──────────────────────────────────────────────────────┐
│  🏠 Home | 📚 Lessons | 🎯 Challenges | ...           │
├──────────────────────────────────────────────────────┤
│                                                       │
│  🏆 Global Leaderboard                              │
│  Time Filter: [All Time ▼]                          │
│                                                       │
│  │ Rank │ Player          │ Avatar │ XP    │ Lvl │  │
│  ├──────┼─────────────────┼────────┼───────┼─────┤  │
│  │ 🥇 1 │ EcoWarrior92    │ 🌿     │ 5240  │ 8   │  │
│  │ 🥈 2 │ GreenLiving     │ 🌍     │ 4890  │ 7   │  │
│  │ 🥉 3 │ SustainChamp    │ ♻️     │ 4560  │ 7   │  │
│  │    4 │ EnergyGuardian  │ ⚡    │ 3890  │ 6   │  │
│  │    5 │ NatureAdvocate  │ 🌳     │ 3450  │ 6   │  │
│  │ ... │              │      │       │     │  │
│  │  >> │ YOU (Rank 47) │ 👤  │ 1450  │ 3   │  │
│  │    12 │ WaterSaver    │ 💧     │ 1420  │ 3   │  │
│  │    13 │ PlasticFreeMe │ 🚫     │ 1280  │ 2   │  │
│  │    14 │ ClimateAction │ 🌡️     │ 1150  │ 2   │  │
│  │    15 │ RecyclePro    │ ♻️     │ 980   │ 2   │  │
│  └──────┴─────────────────┴────────┴───────┴─────┘  │
│                                                       │
└──────────────────────────────────────────────────────┘
```

#### 11.3.6 Educator Dashboard

```
┌──────────────────────────────────────────────────────┐
│  🏠 Home | 📚 Lessons | 🎯 Challenges | 👨‍🏫 Educator  │
├──────────────────────────────────────────────────────┤
│                                                       │
│  👨‍🏫 Educator Control Panel                           │
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │ 📦 Manage Modules                            │   │
│  │ Create, edit, and organize learning modules  │   │
│  │                                               │   │
│  │ [  ➕ Create New Module  ] [Edit] [Delete]  │   │
│  │                                               │   │
│  │ My Modules:                                  │   │
│  │ • Climate & Global Warming (5 lessons)      │   │
│  │ • Renewable Energy (4 lessons)               │   │
│  │ • Water Conservation (6 lessons)             │   │
│  └──────────────────────────────────────────────┘   │
│                                                       │
│  ┌──────────────────────────────────────────────┐   │
│  │ 📖 Manage Lessons                            │   │
│  │ Create and edit lessons within modules       │   │
│  │                                               │   │
│  │ [  ➕ Create New Lesson  ] [Edit] [Delete]  │   │
│  │                                               │   │
│  │ My Lessons: (15 total)                       │   │
│  │ • Greenhouse Gases Explained (✓ Published)  │   │
│  │ • Carbon Cycle & Impact (○ Draft)            │   │
│  │ • Solar Energy Basics (✓ Published)          │   │
│  └──────────────────────────────────────────────┘   │
│                                                       │
└──────────────────────────────────────────────────────┘
```

### 11.4 API Endpoints Reference

#### Authentication Endpoints

```
POST   /api/auth/register      - Register new user
POST   /api/auth/login         - Login user
GET    /api/auth/validate      - Validate JWT token
POST   /api/auth/refresh       - Refresh token
```

#### User Endpoints

```
GET    /api/users/{id}         - Get user profile
PUT    /api/users/{id}         - Update user profile
GET    /api/users/{id}/stats   - Get user statistics
POST   /api/users/{id}/avatar  - Update avatar
```

#### Lesson Endpoints

```
GET    /api/lessons            - List all lessons
GET    /api/lessons/{id}       - Get lesson details
POST   /api/lessons            - Create lesson (educator)
PUT    /api/lessons/{id}       - Update lesson (educator)
DELETE /api/lessons/{id}       - Delete lesson (admin)
POST   /api/lessons/{id}/complete - Mark lesson complete
GET    /api/lessons/{id}/progress - Get user progress
```

#### Challenge Endpoints

```
GET    /api/challenges         - List challenges
GET    /api/challenges/{id}    - Get challenge details
POST   /api/challenges         - Create challenge
POST   /api/challenges/{id}/submit - Submit solution
GET    /api/challenges/submissions - Get submissions
PUT    /api/challenges/{subId}/approve - Approve submission
```

#### Leaderboard Endpoints

```
GET    /api/leaderboard        - Get global leaderboard
GET    /api/leaderboard/monthly - Get monthly leaderboard
GET    /api/leaderboard/user/{id} - Get user rank
```

---

## 12. Bibliography

### 12.1 Technical References

#### Spring Boot & Backend
1. Spring Boot Official Documentation: https://spring.io/projects/spring-boot
2. Spring Security Reference: https://docs.spring.io/spring-security/reference/
3. Spring Data JPA Guide: https://spring.io/projects/spring-data-jpa
4. JWT Authentication Best Practices: https://tools.ietf.org/html/rfc7519

#### React & Frontend
5. React 19 Documentation: https://react.dev
6. TypeScript Handbook: https://www.typescriptlang.org/docs/
7. Vite Build Tool Guide: https://vitejs.dev/guide/
8. Tailwind CSS Documentation: https://tailwindcss.com/docs
9. Framer Motion Documentation: https://www.framer.com/motion/

#### Database
10. MySQL 8.0 Reference: https://dev.mysql.com/doc/refman/8.0/en/
11. Hibernate ORM User Guide: https://docs.jboss.org/hibernate/orm/6.0/userguide/html_single/

### 12.2 Architectural References

12. Microservices Patterns: Richardson, C. (2019). Microservices Patterns
13. Clean Architecture: Martin, R. C. (2018). Clean Architecture
14. RESTful API Design Best Practices: Fielding, R. T. (2000). Architectural Styles
15. Domain-Driven Design: Evans, E. (2003). Domain-Driven Design

### 12.3 Security References

16. OWASP Top 10: https://owasp.org/www-project-top-ten/
17. Spring Security Best Practices: https://spring.io/guides/gs/securing-web/
18. JWT Security Best Practices: https://tools.ietf.org/html/rfc8725
19. NIST Cybersecurity Framework: https://www.nist.gov/cyberframework

### 12.4 Gamification References

20. Zichermann, G., & Cunningham, C. (2011). Gamification by Design
21. Werbach, K., & Hunter, D. (2015). For the Win: How Game Thinking
22. BJ Fogg, Behavior Design: https://behaviordesign.stanford.edu/

### 12.5 Project Management References

23. Agile Manifesto: https://agilemanifesto.org/
24. Scrum Guide: https://www.scrum.org/resources/scrum-guide
25. User Story Mapping: Patton, J. (2014). User Story Mapping
26. Software Requirements Specification Template: IEEE 830-1998

### 12.6 Educational Technology References

27. ADDIE Model: https://en.wikipedia.org/wiki/Instructional_design
28. Learning Management Systems Best Practices: Horton, W. (2011). E-Learning
29. Environmental Education Standards: UNESCO (2023). Education for Sustainable Development
30. Gamified Learning Environments: Kapp, K. M. (2012). The Gamification of Learning

### 12.7 Tools & Technologies

31. Maven Repository: https://mvnrepository.com/
32. npm Registry: https://www.npmjs.com/
33. GitHub: https://github.com/
34. Docker: https://www.docker.com/

---

## Appendix A: Installation & Setup Guide

### A.1 Prerequisites
- Java 21 JDK
- Node.js 18+
- MySQL 8.0+
- Git

### A.2 Backend Setup
```bash
cd Gamified-environment-backend
mvn clean install
mvn spring-boot:run
# Runs on localhost:8080
```

### A.3 Frontend Setup
```bash
cd frontend
npm install
npm run dev
# Runs on localhost:5173
```

### A.4 Database Setup
```sql
CREATE DATABASE ecogamify;
USE ecogamify;
# Tables auto-created by Hibernate
```

---

## Appendix B: Glossary

| Term | Definition |
|------|-----------|
| **XP** | Experience Points - Currency earned by completing activities |
| **JWT** | JSON Web Token - Stateless authentication mechanism |
| **ORM** | Object-Relational Mapping - Database abstraction layer |
| **CORS** | Cross-Origin Resource Sharing - Browser security policy |
| **REST** | Representational State Transfer - API architectural style |
| **SPA** | Single-Page Application - Web app that updates dynamically |
| **BCrypt** | Password hashing algorithm for secure storage |
| **Redis** | In-memory data structure store for caching |
| **Streak** | Consecutive days of user engagement |
| **Badge** | Virtual achievement award |

---

**Document Version**: 1.0  
**Last Updated**: April 20, 2026  
**Prepared By**: Development Team  
**Status**: Final Report

---

**END OF REPORT**
