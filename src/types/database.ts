export type VerificationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Under Review';

export interface Profile {
  id: string;
  user_id?: string;
  full_name: string | null;
  email: string | null; // Explicitly required
  avatar_url?: string | null;
  headline?: string | null;
  location?: string | null;
  about?: string | null;
  role: string | null;
  skills?: string[] | null;
  experience_level?: string | null;
  education?: string | null;
  portfolio_url?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  profile_completion?: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface UserVerification {
  id: string;
  profile_id: string;
  role: string;
  verification_type: string;
  status: VerificationStatus;
  verified_at: string | null;
  created_at: string;
  // Joined fields
  profiles?: Profile;
}

export interface UserBadge {
  id: string;
  profile_id: string;
  badge_key: string;
  badge_label: string;
  badge_description: string | null;
  icon: string | null;
  awarded_at: string; // Explicitly required
  // Joined fields
  profiles?: Profile;
}

export interface Idea {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  problem_statement: string | null;
  target_market: string | null;
  current_stage: string | null;
  status: string | null;
  tags: string[] | null;
  ai_quality_score: number | null;
  created_at: string;
  is_active: boolean | null;
  boost_score: number | null;
  industry: string | null;
  is_verified: boolean | null;
  // Joined fields
  profiles?: Profile;
}
