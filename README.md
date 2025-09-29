

# CRM Kanban Board

A Trello-like CRM Kanban board with Google authentication, built with Next.js, TypeScript, and Tailwind CSS.

## Getting Started

First, run the development server:
```bash
npm i (install pkgs)
npm run dev

## Features Completed

###  1: Authentication & Project Management ✅
- Google OAuth authentication using NextAuth.js
- Route protection for authenticated users only
- Project CRUD operations (Create, Read, Update, Delete)

###  2: Kanban Board with Columns & Cards ✅
- Column CRUD operations
- Card CRUD operations with priority levels
- Card modal with details and history tabs

###  3: Advanced Features ✅
- **Enhanced Drag & Drop** using @dnd-kit for smooth reordering
- **Complete Card History** tracking all movements with timestamps
- **Team Member Assignment** with static team list (6 members)
- **Advanced Filtering** by priority, assignee, and search
- **Multiple Sorting Options** by priority, date, and title
- **Undo Functionality** for deletions and moves with toast notifications
- **Responsive Design** optimized for mobile and desktop


## New Advanced Features

### Drag & Drop
- Smooth card reordering within columns
- Moving cards between columns
- Touch device support

### Team Collaboration
- Assign cards to team members
- Filter by assignee
- Team member avatars and roles

### Filtering & Sorting
- **Search**: Real-time card title/description search
- **Priority Filter**: Filter by High/Medium/Low priority
- **Assignee Filter**: Filter by assigned team member
- **Sort Options**: Newest/Oldest, Priority, Title A-Z/Z-A

### Card History
- Complete audit trail of card movements
- Timestamps and user information
- From/To column tracking
- Accessible via card modal history tab

### Undo Functionality
- Undo card deletions within 5 seconds
- Undo column deletions (including contained cards)
- Undo card movements
- Toast notifications with undo buttons


## LocalStorage Keys

- `crm-kanban-projects`: Stores all projects data
- `crm-kanban-columns`: Stores all columns data  
- `crm-kanban-cards`: Stores all cards data
- `crm-kanban-card-history`: Stores card movement history
- `crm-kanban-undo-actions`: Stores undo actions (expire after 30 seconds)

# Google OAuth Credentials
GOOGLE_CLIENT_ID=ADD
GOOGLE_CLIENT_SECRET=ADD
NEXTAUTH_SECRET=ASKHDAHSDAHSDqweqweqweqweqwewqweqwqweqw
NEXTAUTH_URL=http://localhost:3000

# Resetting Demo Data
To clear all data, open browser developer tools and run:
localStorage.clear()

