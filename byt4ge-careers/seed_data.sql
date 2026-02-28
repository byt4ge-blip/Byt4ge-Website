-- Run this in your Supabase SQL Editor to populate initial data

-- 1. Clear existing jobs (Optional - use with caution)
-- DELETE FROM public.jobs;

-- 2. Insert Featured Jobs (Featured on Home Page)
INSERT INTO public.jobs (title, category, location, type, salary, description)
VALUES 
('Full Stack Developer', 'experienced', 'Remote', 'Full-time', '₹15L - ₹25L', 'Building scalable web applications using React, Node.js, and PostgreSQL. Focused on performance and modular architecture.'),
('UX/UI Designer', 'experienced', 'Chennai / Hybrid', 'Full-time', '₹10L - ₹18L', 'Creating intuitive user experiences and beautiful interfaces for our international client base.'),
('Cloud Architect', 'experienced', 'Bangalore', 'Full-time', '₹25L - ₹40L', 'Designing and implementing robust cloud infrastructure using AWS and Azure for high-traffic applications.');

-- 3. Insert Internships (Featured on Home Page Internship section)
INSERT INTO public.jobs (title, category, location, icon, duration, description)
VALUES 
('Web Development', 'internship', 'Remote', '💻', '3–6 Months', 'Build modern, responsive web applications using React, Next.js, and cutting-edge frontend & backend technologies.'),
('AI & Machine Learning', 'internship', 'Remote', '🤖', '3–6 Months', 'Work on real-world AI/ML projects including NLP, computer vision, and deep learning model development.'),
('Mobile App Development', 'internship', 'Remote', '📱', '3–6 Months', 'Design and develop cross-platform mobile apps using Flutter, React Native, or native Android/iOS frameworks.'),
('Cloud & DevOps', 'internship', 'Remote', '☁️', '3–6 Months', 'Gain hands-on experience with AWS, Docker, Kubernetes, CI/CD pipelines, and cloud infrastructure management.'),
('UI/UX Design', 'internship', 'Remote', '🎨', '3–6 Months', 'Create user-centered designs, wireframes, prototypes, and design systems for real products using Figma.'),
('Cybersecurity', 'internship', 'Remote', '🔒', '3–6 Months', 'Learn ethical hacking, vulnerability assessment, penetration testing, and security best practices hands-on.');

-- 4. Additional Entry-Level Roles (For All Jobs Page)
INSERT INTO public.jobs (title, category, location, type, salary, description)
VALUES 
('Junior Frontend Engineer', 'entry-level', 'Remote', 'Full-time', '₹6L - ₹10L', 'Passionate about Clean Code and Modern CSS? Join our frontend team and build pixel-perfect UIs.'),
('Associate Data Analyst', 'entry-level', 'Chennai', 'Full-time', '₹5L - ₹8L', 'Translate complex data into actionable insights. High proficiency in SQL and Python required.');

-- 5. Additional Leadership Roles (For All Jobs Page)
INSERT INTO public.jobs (title, category, location, type, salary, description)
VALUES 
('Engineering Manager', 'leadership', 'Remote', 'Full-time', '₹35L - ₹50L', 'Lead a team of 10+ engineers and oversee delivery of complex IT solutions for enterprise clients.'),
('Chief of Staff', 'leadership', 'Bangalore', 'Full-time', '₹30L - ₹45L', 'Streamlining operations and driving strategic initiatives across the organization.');

-- 6. Admin User Management
-- Use this to grant admin privileges to the specific email address
-- Note: The user must already exist in Supabase Auth

UPDATE public.profiles 
SET role = 'admin' 
WHERE email = 'byt4ge@gmail.com';

-- If you need to manually insert the profile (if trigger didn't run)
-- INSERT INTO public.profiles (id, email, full_name, role)
-- VALUES ('USER_ID_FROM_AUTH_TAB', 'byt4ge@gmail.com', 'Admin User', 'admin')
-- ON CONFLICT (id) DO UPDATE SET role = 'admin';

-- If you want to update the password via SQL (Supabase local/self-hosted or direct DB access)
-- UPDATE auth.users 
-- SET encrypted_password = crypt('NEW_PASSWORD', gen_salt('bf'))
-- WHERE email = 'byt4ge@gmail.com';
