# Project Schema: Byt4ge Careers Platform

This document outlines the architecture, file structure, and database schema for the Byt4ge Careers Platform after its migration to Supabase.

## 🏗 Architectural Overview

The project is built as a modern, vanilla web application with a decentralized client-side architecture and a centralized **Supabase** backend.

- **Frontend**: Vanilla HTML5, CSS3, and JavaScript.
- **Backend-as-a-Service**: Supabase (PostgreSQL, Auth, RLS).
- **Styling**: Premium custom CSS with a focus on glassmorphism and modern UI trends.

---

## 📂 File System Structure

```text
byt4ge-careers/
├── assets/                  # Static assets (logos, images)
├── admin-dashboard.html     # Recruiter/Admin portal
├── all-jobs.html           # Full job board
├── dashboard.html           # Candidate personal dashboard
├── careers.html             # Main Careers landing page (formerly index.html)
├── login.html               # User authentication (Login)
├── signup.html              # User authentication (Signup)
├── index.html               # Main Byt4ge company landing page (formerly main.html)
├── resume-builder.html      # Multi-step resume & profile creator
├── script.js                # Core careers logic & global auth listener
├── main-script.js           # Main landing page animations & contact form
├── supabase-config.js       # Supabase client initialization
├── styles.css               # Global careers design system
├── main-styles.css          # Main landing page specific styles
└── recruiter-dashboard.css  # Admin-specific styling
```

---

## 🗄 Database Schema (Supabase)

### 1. `profiles`
Stores core user information and system roles.
- `id`: `uuid` (Primary Key, matches `auth.users`)
- `full_name`: `text`
- `email`: `text`
- `role`: `text` (default: 'candidate', 'admin')
- `created_at`: `timestamp`

### 2. `jobs`
Stores job openings managed by administrators.
- `id`: `uuid` (Primary Key)
- `title`: `text`
- `category`: `text` (entry-level, experienced, leadership)
- `location`: `text`
- `description`: `text`
- `type`: `text` (Full-time, Part-time, etc.)
- `salary`: `text`
- `created_at`: `timestamp`

### 3. `candidates`
Stores job applications and candidate profiles.
- `id`: `uuid` (Primary Key)
- `user_id`: `uuid` (Foreign Key -> `profiles.id`)
- `full_name`: `text`
- `email`: `text`
- `phone`: `text`
- `skills`: `text[]` (Array of tech skills)
- `experience`: `text`
- `summary`: `text`
- `status`: `text` (pending, selected, rejected)
- `job_id`: `uuid` (Foreign Key -> `jobs.id`)
- `job_title`: `text`
- `applied_at`: `timestamp`

### 4. `messages`
Stores inquiries from the main website's collaboration form.
- `id`: `uuid` (Primary Key)
- `name`: `text`
- `email`: `text`
- `service`: `text`
- `message`: `text`
- `created_at`: `timestamp`

### 5. `internship_applicants`
Specialized tracking for internship seekers.
- `id`: `uuid` (Primary Key)
- `full_name`: `text`
- `email`: `text`
- `status`: `text`
- `applied_at`: `timestamp`

---

## 🔐 Security & Access Control

The project utilizes **Row Level Security (RLS)** in Supabase to ensure data privacy:
- **Public**: Can view `jobs`.
- **Authenticated Users**: Can manage their own `profiles` and `candidates` entries.
- **Admins**: Have full CRUD access to `jobs`, `candidates`, `messages`, and `internship_applicants`.
