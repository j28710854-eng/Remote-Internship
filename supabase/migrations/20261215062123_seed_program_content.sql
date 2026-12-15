/*
# Seed program content

1. Data
- 8 weeks with placeholder modules (JSONB arrays of { title, content }) and YouTube placeholder links.
- 25 quiz questions for week 1 (JSONB) stored in a quiz_bank table keyed by week_number.
- 10 project ideas across tracks.
- A new-profile trigger that auto-creates a profiles row on signup.

2. New Table
- quiz_bank: week_number (unique), questions jsonb.

3. Security
- quiz_bank readable by all authenticated; service_role full.
- Trigger uses SECURITY DEFINER to insert profiles on signup.
*/

CREATE TABLE IF NOT EXISTS public.quiz_bank (
  week_number int PRIMARY KEY,
  questions jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.quiz_bank ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.quiz_bank TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.quiz_bank TO service_role;

DROP POLICY IF EXISTS "quiz_bank_select_authenticated" ON public.quiz_bank;
CREATE POLICY "quiz_bank_select_authenticated"
ON public.quiz_bank FOR SELECT TO authenticated
USING (true);

-- auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'Student'), 'student')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO supabase_auth_admin;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

INSERT INTO public.weeks (week_number, title, summary, modules, youtube_url, suggested_by, phase) VALUES
(1, 'Getting Started: Tools, Git & Professional Habits', 'Setup your environment, learn Git and GitHub, and how a remote internship actually works.', $$
[
  {"title": "Welcome & program overview", "content": "What you will build over 8 weeks, how reviews work, and what a great submission looks like."},
  {"title": "Setting up your workspace", "content": "Install VS Code, Node.js and Git. Create your GitHub account and enable 2FA."},
  {"title": "Git basics: commit early, commit often", "content": "init, add, commit, push, pull. Why small descriptive commits matter for your review score."},
  {"title": "GitHub workflow & README", "content": "Branches, pull requests, and writing a README that explains your project."},
  {"title": "Working remotely like a pro", "content": "Communication, asking for help well, and managing your time across 8 weeks."}
]
$$::jsonb, 'https://www.youtube.com/watch?v=abc123', CURRENT_DATE + 7, 'learning'),
(2, 'Your Own Project: Plan & Scaffold', 'Pick something small you can finish. Plan it and scaffold the repo.', $$
[
  {"title": "Choosing a doable project", "content": "Scope small. A finished small project beats an unfinished big one."},
  {"title": "Planning without AI", "content": "Write your own plan. AI use is discouraged here — the struggle is the learning."},
  {"title": "Repo setup the right way", "content": "Create the repo, add a README, .gitignore, and your first commit."}
]
$$::jsonb, 'https://www.youtube.com/watch?v=def456', CURRENT_DATE + 14, 'own-project'),
(3, 'Your Own Project: Build Week 1', 'Core features first. Commit in small, descriptive chunks.', $$
[
  {"title": "Build the core feature", "content": "One feature that works end to end before anything else."},
  {"title": "Commit hygiene", "content": "Aim for many small commits on different days — your commit health score depends on it."}
]
$$::jsonb, 'https://www.youtube.com/watch?v=ghi789', CURRENT_DATE + 21, 'own-project'),
(4, 'Your Own Project: Finish & Submit', 'Polish, README, and submit your repo for review.', $$
[
  {"title": "Polish & finish", "content": "Fix bugs, tidy the UI, finish the README."},
  {"title": "Submitting for review", "content": "Paste your public repo URL. We check it is public, has a README, and analyze commits."},
  {"title": "Reading your review report", "content": "Score, feedback, and what 'needs resubmission' means (spoiler: nobody fails)."}
]
$$::jsonb, 'https://www.youtube.com/watch?v=jkl012', CURRENT_DATE + 28, 'own-project'),
(5, 'New Project: Pick From Our Idea List', 'Choose a project idea from our list for the final stretch.', $$
[
  {"title": "Browsing the idea list", "content": "Cards with difficulty and tech. Pick one that stretches you a little."},
  {"title": "Auto-assignment", "content": "If you do not pick within 3 days of week 5 starting, we assign one based on your track."}
]
$$::jsonb, 'https://www.youtube.com/watch?v=mno345', CURRENT_DATE + 35, 'idea-project'),
(6, 'Idea Project: Build Week 1', 'Scaffold and build the first feature of your assigned or chosen idea.', $$
[
  {"title": "Understand the idea", "content": "Read the description and break it into small features."},
  {"title": "First working version", "content": "Get something rough running, committed in small pieces."}
]
$$::jsonb, 'https://www.youtube.com/watch?v=pqr678', CURRENT_DATE + 42, 'idea-project'),
(7, 'Idea Project: Build Week 2', 'Add the harder parts. Keep commits small and frequent.', $$
[
  {"title": "The hard feature", "content": "Tackle the most difficult part now, not in week 8."},
  {"title": "Mid-project self review", "content": "Re-read your code. Rename confusing things. Delete dead code."}
]
$$::jsonb, 'https://www.youtube.com/watch?v=stu890', CURRENT_DATE + 49, 'idea-project'),
(8, 'Idea Project: Finish & Final Submission', 'Final deadline with a 5-day grace period. Finish strong.', $$
[
  {"title": "Final polish", "content": "README, screenshots, cleanup."},
  {"title": "Final submission", "content": "Submit the repo. Final deadline is end of week 8, with a 5-day grace period."},
  {"title": "What happens next", "content": "Admin approves, your certificate is issued with a unique ID and QR code."}
]
$$::jsonb, 'https://www.youtube.com/watch?v=vwx123', CURRENT_DATE + 56, 'idea-project')
ON CONFLICT (week_number) DO NOTHING;

INSERT INTO public.quiz_bank (week_number, questions) VALUES
(1, $$
[
  {"id": "q1", "question": "What does the 'git init' command do?", "options": ["Creates a new Git repository", "Downloads a repository", "Commits changes", "Creates a branch"], "answer": 0},
  {"id": "q2", "question": "Which command stages a file for commit?", "options": ["git stage", "git add", "git commit", "git push"], "answer": 1},
  {"id": "q3", "question": "What is a commit message for?", "options": ["Styling the code", "Describing what changed and why", "Naming the repository", "Adding a license"], "answer": 1},
  {"id": "q4", "question": "Which of these is a poor commit message?", "options": ["Add login form validation", "Fix navbar overflow on mobile", "update", "Refactor data fetching into a hook"], "answer": 2},
  {"id": "q5", "question": "What does 'git push' do?", "options": ["Uploads local commits to the remote repository", "Downloads changes", "Merges branches", "Undoes a commit"], "answer": 0},
  {"id": "q6", "question": "What is a README file for?", "options": ["Storing secrets", "Explaining what the project is and how to run it", "Listing every commit", "Storing dependencies"], "answer": 1},
  {"id": "q7", "question": "What is a Git branch?", "options": ["A separate line of development", "A type of merge", "An error state", "A GitHub user"], "answer": 0},
  {"id": "q8", "question": "Why commit on multiple different days?", "options": ["It looks busier", "It shows steady, consistent work", "It is required by Git", "It saves space"], "answer": 1},
  {"id": "q9", "question": "What does 2FA on GitHub add?", "options": ["Extra commits", "An extra layer of account security", "Faster pushes", "Private repos"], "answer": 1},
  {"id": "q10", "question": "What goes in a .gitignore file?", "options": ["Files Git should not track, like node_modules", "Your todo list", "Branch names", "Commit messages"], "answer": 0},
  {"id": "q11", "question": "Which command shows your commit history?", "options": ["git status", "git log", "git diff", "git show"], "answer": 1},
  {"id": "q12", "question": "What is a pull request?", "options": ["A request to merge your branch into another", "A Git error", "Downloading a repo", "A commit type"], "answer": 0},
  {"id": "q13", "question": "What does 'git status' tell you?", "options": ["Which files are staged or modified", "Your grade", "Remote server status", "GitHub uptime"], "answer": 0},
  {"id": "q14", "question": "What is a merge conflict?", "options": ["When two changes clash and Git needs help", "A deleted branch", "A failed push", "A network error"], "answer": 0},
  {"id": "q15", "question": "Best first step when stuck on a bug?", "options": ["Rewrite everything", "Read the error message carefully", "Delete the file", "Restart the computer"], "answer": 1},
  {"id": "q16", "question": "What makes a good bug report when asking for help?", "options": ["'It does not work'", "What you tried, what you expected, what happened", "Just a screenshot", "Nothing, just wait"], "answer": 1},
  {"id": "q17", "question": "What is the difference between 'git add' and 'git commit'?", "options": ["None", "add stages changes, commit records them", "commit stages, add records", "add uploads, commit downloads"], "answer": 1},
  {"id": "q18", "question": "Why avoid committing secrets like API keys?", "options": ["It slows Git down", "Anyone who sees the repo can use them", "GitHub forbids large files", "It breaks the README"], "answer": 1},
  {"id": "q19", "question": "What does cloning a repository mean?", "options": ["Making a local copy of a remote repo", "Deleting a repo", "Renaming a branch", "Merging two repos"], "answer": 0},
  {"id": "q20", "question": "What is a fork?", "options": ["Your own copy of someone else's repo under your account", "A Git error", "A branch on the same repo", "A commit type"], "answer": 0},
  {"id": "q21", "question": "Which is a descriptive commit message?", "options": ["changes", "final version", "Fix off-by-one error in quiz scoring", "asdf"], "answer": 2},
  {"id": "q22", "question": "What should you do before starting new work in a shared repo?", "options": ["git pull to get the latest changes", "Delete your branch", "Make a new repo", "Change the README"], "answer": 0},
  {"id": "q23", "question": "What is 'node_modules'?", "options": ["Installed dependencies that should not be committed", "Your source code", "A Git folder", "A config file"], "answer": 0},
  {"id": "q24", "question": "Why write small commits instead of one giant one?", "options": ["Easier to review, understand and undo", "Commits cost money", "Small commits run faster", "No reason"], "answer": 0},
  {"id": "q25", "question": "What is the last step to share your local work on GitHub?", "options": ["git commit", "git add", "git push", "git init"], "answer": 2}
]
$$::jsonb)
ON CONFLICT (week_number) DO NOTHING;

INSERT INTO public.project_ideas (title, description, track, difficulty, tech) VALUES
('Personal Portfolio Website', 'Build a responsive portfolio with your projects, skills and a contact form.', 'Web Development', 'Easy', ARRAY['HTML', 'CSS', 'JavaScript']),
('Expense Tracker', 'Track income and expenses by category with charts and localStorage persistence.', 'Web Development', 'Medium', ARRAY['React', 'Chart.js']),
('Weather Dashboard', 'Search any city and show current weather plus a 5-day forecast.', 'Web Development', 'Medium', ARRAY['React', 'OpenWeather API']),
('Chatbot for College FAQs', 'A rule-based chatbot answering common college questions (hours, fees, events).', 'AI/ML', 'Medium', ARRAY['Python', 'Flask']),
('Handwritten Digit Recognizer', 'Train a simple model on MNIST and recognize digits drawn in the browser.', 'AI/ML', 'Hard', ARRAY['Python', 'TensorFlow']),
('Student Marks Analyzer', 'Upload a marks CSV and get averages, toppers and subject-wise analysis.', 'Data Analytics', 'Easy', ARRAY['Python', 'Pandas']),
('COVID Data Dashboard', 'Interactive dashboard exploring public COVID datasets with filters.', 'Data Analytics', 'Medium', ARRAY['Python', 'Plotly']),
('To-Do Android App', 'A clean to-do app with categories, reminders and local notifications.', 'App Development', 'Easy', ARRAY['Kotlin', 'Room']),
('Recipe Finder App', 'Browse and save recipes with search and favorites, working offline.', 'App Development', 'Medium', ARRAY['Flutter', 'SQLite']),
('College Event Ticketing UI', 'Design and prototype a ticket booking flow for college fests.', 'UI/UX', 'Easy', ARRAY['Figma', 'Prototyping'])
ON CONFLICT DO NOTHING;
