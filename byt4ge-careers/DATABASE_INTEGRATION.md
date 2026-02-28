# Byt4ge Database Integration Guide

This guide details the database structure required to make the Byt4ge Careers Platform persistent and production-ready. We recommend using **Supabase** (PostgreSQL) as it provides a built-in API, making it easy to connect directly from your frontend without a separate backend server.

---

## 1. Database Schema Design

You need **3 Core Tables** to replace the current `localStorage` system.

### Table 1: `profiles` (Users)
Stores user account details. Linked to Supabase Auth.

| Column Name | Data Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary Key (matches Auth ID) |
| `email` | `text` | User's email address |
| `full_name` | `text` | User's display name |
| `role` | `text` | 'admin' or 'candidate' (default) |
| `created_at` | `timestamp` | Account creation date |

### Table 2: `applications` (Job Candidates)
Stores job application data, exam scores, and status.

| Column Name | Data Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary Key |
| `user_id` | `uuid` | Foreign Key -> `profiles.id` |
| `full_name` | `text` | Candidate Name |
| `email` | `text` | Candidate Email |
| `skills` | `text[]` | Array of skill strings (e.g., ['Python', 'JS']) |
| `exam_score` | `integer` | The calculated exam score (0-100) |
| `suitability_score` | `integer` | AI suitability score (0-100) |
| `status` | `text` | 'pending', 'selected', 'rejected' |
| `resume_url` | `text` | URL to the stored PDF in Storage |
| `created_at` | `timestamp` | Application date |

### Table 3: `internships` (Internship Applicants)
Stores internship application data.

| Column Name | Data Type | Description |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary Key |
| `full_name` | `text` | Applicant Name |
| `email` | `text` | Applicant Email |
| `resume_url` | `text` | URL to the stored PDF |
| `status` | `text` | 'pending', 'selected', 'rejected' |
| `created_at` | `timestamp` | Application date |

---

## 2. SQL Setup Script

Run this SQL script in your Supabase SQL Editor to create the entire database structure instantly.

```sql
-- 1. Create Profiles Table
create table profiles (
  id uuid references auth.users not null primary key,
  email text unique not null,
  full_name text,
  role text default 'candidate',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 2. Create Candidates Table (Job Applications)
create table candidates (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users,
  name text not null,
  email text not null,
  phone text,
  job_title text,
  skills text[],
  experience text,
  summary text,
  resume_base64 text,
  status text default 'Pending',
  applied_at timestamp with time zone default timezone('utc'::text, now())
);

-- 3. Create Internship Applicants Table
create table internship_applicants (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  email text not null,
  resume_base64 text,
  status text default 'Pending',
  applied_at timestamp with time zone default timezone('utc'::text, now())
);

-- 4. Create Messages Table (Contact Form)
create table messages (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  email text not null,
  phone text,
  service text,
  message text not null,
  source text default 'Collaboration',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 5. Create Jobs Table (Manage Jobs)
create table jobs (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  category text,
  location text,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- 6. Enable Row Level Security
alter table profiles enable row level security;
alter table candidates enable row level security;
alter table internship_applicants enable row level security;
alter table messages enable row level security;
alter table jobs enable row level security;

-- 7. Create Policies

-- Profiles: Public read, User update
create policy "Public profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can insert their own profile" on profiles for insert with check (auth.uid() = id);

-- Candidates: Admins read all, Candidates insert/read own
create policy "Admins view all candidates" on candidates for select using (auth.jwt() ->> 'email' = 'by4ge@gmail.com');
create policy "Users can insert application" on candidates for insert with check (true);
create policy "Candidates view own application" on candidates for select using (auth.uid() = user_id);

-- Internship Applicants: Admins read all, Public insert
create policy "Admins view all internship_applicants" on internship_applicants for select using (auth.jwt() ->> 'email' = 'by4ge@gmail.com');
create policy "Public can submit internship" on internship_applicants for insert with check (true);

-- Messages: Admins read all, Public insert
create policy "Admins view all messages" on messages for select using (auth.jwt() ->> 'email' = 'by4ge@gmail.com');
create policy "Public can submit messages" on messages for insert with check (true);

-- Jobs: Public read, Admins all
create policy "Jobs are public" on jobs for select using (true);
create policy "Admins manage jobs" on jobs for all using (auth.jwt() ->> 'email' = 'by4ge@gmail.com');
```

---

## 3. Implementation Code

To connect your project, you'll need the `@supabase/supabase-js` library.
Add this to your HTML `<head>`:
```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

### A. Initialization (`script.js`)
Replace your dummy auth logic with this:

```javascript
// Initialize Supabase
const supabaseUrl = 'YOUR_SUPABASE_PROJECT_URL';
const supabaseKey = 'YOUR_SUPABASE_ANON_KEY';
const supabase = supabase.createClient(supabaseUrl, supabaseKey);

// Login Function
async function login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });
    
    if (error) {
        alert('Error: ' + error.message);
    } else {
        // Check if Admin
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', data.user.id)
            .single();
            
        if (profile.role === 'admin') window.location.href = 'admin-dashboard.html';
        else window.location.href = 'dashboard.html';
    }
}
```

### B. Uploading Applications (via Resume Builder)
Applications are primarily generated through the [Resume Builder](resume-builder.html).

```javascript
async function submitApplication(candidateData, resumeFile) {
    // 1. Upload Resume File
    const fileName = `${Date.now()}_${resumeFile.name}`;
    const { data: fileData, error: fileError } = await supabase.storage
        .from('resumes')
        .upload(fileName, resumeFile);
        
    if (fileError) return alert('Resume upload failed: ' + fileError.message);

    // Get Public URL
    const { data: { publicUrl } } = supabase.storage
        .from('resumes')
        .getPublicUrl(fileName);

    // 2. Insert Application Record
    const { error: dbError } = await supabase
        .from('applications')
        .insert([{
            user_id: (await supabase.auth.getUser()).data.user.id,
            full_name: candidateData.name,
            email: candidateData.email,
            skills: candidateData.skills,
            exam_score: candidateData.score,
            suitability_score: candidateData.suitability,
            resume_url: publicUrl,
            status: 'pending'
        }]);

    if (dbError) alert('Database Error: ' + dbError.message);
    else window.location.href = 'dashboard.html';
}
```

### C. Admin Dashboard Data Fetching (`admin-dashboard.html`)
Replace `loadCandidates` with this:

```javascript
async function loadCandidates() {
    const { data: applications, error } = await supabase
        .from('applications')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching data:', error);
        return;
    }

    const tbody = document.getElementById('tableBody');
    // ... render logic remains similar, just iterate over 'applications' array ...
}

async function updateStatus(id, newStatus) {
    const { error } = await supabase
        .from('applications')
        .update({ status: newStatus })
        .eq('id', id);
        
    if (!error) loadCandidates(); // Refresh table
}
```

### D. User Dashboard Status Check (`dashboard.html`)
Replace `checkApplicationStatus` with this:

```javascript
async function checkApplicationStatus() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: app, error } = await supabase
        .from('applications')
        .select('*')
        .eq('user_id', user.id)
        .single(); // Get latest single application

    if (app) {
        // ... logic to hide upload steps and show results ...
        document.getElementById('overallScore').textContent = app.exam_score;
        
        if (app.status === 'selected') {
            document.getElementById('status-selected').style.display = 'block';
        } else if (app.status === 'rejected') {
            document.getElementById('status-rejected').style.display = 'block';
        } else {
            document.getElementById('status-pending').style.display = 'block';
        }
    }
}
```
