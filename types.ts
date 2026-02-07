
export type UserRole = 'seeker' | 'recruiter';

export interface SemanticMapping {
  concept: string;
  originalText: string;
  atsTranslation: string;
  logic: string;
}

export interface RecruiterInsight {
  type: 'green_flag' | 'red_flag';
  target: string;
  comment: string;
  impactScore: number;
}

export interface CareerMilestone {
  year: number;
  role: string;
  focus: string;
  requiredSkills: string[];
}

export interface TrendPrediction {
  skill: string;
  growthProjection: string;
  relevanceScore: number;
  reasoning: string;
}

export interface MarketNode {
  name: string;
  scarcity: number;
  avgSalary: string;
  demand: number;
}

export interface Application {
  id: string;
  company: string;
  role: string;
  status: 'Draft' | 'Applied' | 'Interview' | 'Offer' | 'Rejected';
  appliedDate: string;
  lastFollowUp: string | null;
  matchScore: number;
}

export interface ComparisonResult {
  summary: string;
  candidateRankings: Array<{
    name: string;
    rank: number;
    primaryEdge: string;
    bestFitReason: string;
  }>;
  technicalDifferentiators: Array<{
    skill: string;
    details: string;
  }>;
  culturalNuances: string;
  verdict: string;
}

export interface AnalysisResult {
  matchScore: number;
  granularScores: {
    technical: number;
    softSkills: number;
    experience: number;
    education: number;
  };
  summary: string;
  candidateSummary: string;
  cultureFit: {
    companyVibe: string;
    alignmentScore: number;
    strengths: string[];
    potentialGaps: string[];
  };
  semanticBridge: SemanticMapping[];
  recruiterInsights: RecruiterInsight[];
  atsOptimization: {
    foundKeywords: string[];
    missingKeywords: string[];
    suggestedTweaks: Array<{
      original: string;
      suggestion: string;
      reason: string;
    }>;
  };
  careerTrajectory: Array<{
    phase: string;
    timeframe: string;
    role: string;
    requirements: string[];
  }>;
  coverLetter: string;
  interviewPrep: Array<{
    question: string;
    expectedAnswer: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
  }>;
  skillRoadmap: Array<{
    skill: string;
    importance: number;
    resourceType: string;
  }>;
  jobListings: Array<{
    title: string;
    company: string;
    url: string;
    platform: string;
    matchReason: string;
  }>;
}

export interface AppState {
  resumeText: string;
  jobDescription: string;
  analysis: AnalysisResult | null;
  loading: boolean;
  error: string | null;
}
