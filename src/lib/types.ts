export const TRACKS = [
  'Web Development',
  'AI/ML',
  'Data Analytics',
  'App Development',
  'UI/UX',
] as const;

export type Track = (typeof TRACKS)[number];

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'admin';
  guardian_name: string | null;
  guardian_email: string | null;
  consent_given_at: string | null;
  created_at: string;
};

export type Enrollment = {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  track: Track;
  college: string;
  github_username: string;
  date_of_birth: string;
  guardian_name: string | null;
  guardian_email: string | null;
  status: 'enrolled' | 'withdrawn';
  cohort_start: string;
  cohort_end: string;
  created_at: string;
};

export type OfferLetter = {
  id: string;
  enrollment_id: string;
  user_id: string;
  offer_id: string;
  full_name: string;
  track: string;
  start_date: string;
  end_date: string;
  issued_at: string;
};

export type WeekModule = { title: string; content: string };

export type Week = {
  id: string;
  week_number: number;
  title: string;
  summary: string;
  modules: WeekModule[];
  youtube_url: string | null;
  suggested_by: string | null;
  phase: 'learning' | 'own-project' | 'idea-project';
};

export type QuizQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: number;
};

export type QuizAttempt = {
  id: string;
  user_id: string;
  week_number: number;
  score: number;
  total: number;
  answers: { id: string; picked: number }[];
  created_at: string;
};

export type ProjectIdea = {
  id: string;
  title: string;
  description: string;
  track: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tech: string[];
};

export type Project = {
  id: string;
  user_id: string;
  phase: 'own' | 'idea';
  title: string;
  idea_id: string | null;
  repo_url: string | null;
  chosen_at: string;
};

export type CommitHealth = {
  label: 'Healthy' | 'Needs a look' | 'Suspicious';
  reasons: string[];
  commitCount: number;
  daysWithCommits: number;
  repoPublic: boolean;
  hasReadme: boolean;
};

export type Submission = {
  id: string;
  user_id: string;
  project_id: string | null;
  phase: 'own' | 'idea';
  repo_url: string;
  commit_health: CommitHealth;
  status: 'pending' | 'needs_resubmission' | 'approved';
  created_at: string;
};

export type Review = {
  id: string;
  submission_id: string;
  score: number;
  strengths: string[];
  improvements: string[];
  structure_notes: string;
  created_at: string;
};

export type Certificate = {
  id: string;
  certificate_id: string;
  user_id: string;
  full_name: string;
  track: string;
  tier: 'Completion' | 'Merit' | 'Excellence';
  completion_date: string;
  revoked: boolean;
  issued_at: string;
};

export type AdminNote = {
  id: string;
  submission_id: string;
  note: string;
  created_at: string;
};
