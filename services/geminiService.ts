
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ComparisonResult, CareerMilestone, TrendPrediction, MarketNode } from "../types";

export interface ScoutedCandidate {
  name: string;
  role: string;
  match: number;
  tags: string[];
  aiInsight: string;
  cv: string;
  sourceUrl: string; 
  predictions?: {
    retention: number;
    performance: number;
    flightRisk: number;
  };
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Analyze resume for job alignment and recruiter insights
export const analyzeResume = async (resume: string, jobDescription: string): Promise<AnalysisResult> => {
  const prompt = `
    TASK: RecruitEdge Rapid High-Velocity Alignment.
    INPUTS: Candidate Signature (Resume) and Mission Objective (JD).
    RESUME: ${resume}
    JOB DESCRIPTION: ${jobDescription}
    INSTRUCTION: Generate a comprehensive analysis. Include "Recruiter Insights" which are 4-6 specific flags (green_flag or red_flag) that a high-tier recruiter would notice.
  `;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchScore: { type: Type.NUMBER },
          granularScores: {
            type: Type.OBJECT,
            properties: {
              technical: { type: Type.NUMBER },
              softSkills: { type: Type.NUMBER },
              experience: { type: Type.NUMBER },
              education: { type: Type.NUMBER }
            },
            required: ["technical", "softSkills", "experience", "education"]
          },
          summary: { type: Type.STRING },
          candidateSummary: { type: Type.STRING },
          cultureFit: {
            type: Type.OBJECT,
            properties: {
              companyVibe: { type: Type.STRING },
              alignmentScore: { type: Type.NUMBER },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              potentialGaps: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          recruiterInsights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING },
                target: { type: Type.STRING },
                comment: { type: Type.STRING },
                impactScore: { type: Type.NUMBER }
              }
            }
          },
          semanticBridge: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                concept: { type: Type.STRING },
                originalText: { type: Type.STRING },
                atsTranslation: { type: Type.STRING },
                logic: { type: Type.STRING }
              }
            }
          },
          atsOptimization: {
            type: Type.OBJECT,
            properties: {
              foundKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestedTweaks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    original: { type: Type.STRING },
                    suggestion: { type: Type.STRING },
                    reason: { type: Type.STRING }
                  }
                }
              }
            }
          },
          jobListings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                url: { type: Type.STRING },
                platform: { type: Type.STRING },
                matchReason: { type: Type.STRING }
              }
            }
          },
          coverLetter: { type: Type.STRING },
          interviewPrep: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                expectedAnswer: { type: Type.STRING },
                difficulty: { type: Type.STRING }
              }
            }
          }
        },
        required: ["matchScore", "granularScores", "summary", "semanticBridge", "atsOptimization", "jobListings", "recruiterInsights"]
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

// Scout market for REAL candidates using HIGH-VELOCITY FLASH MODEL
export const scoutMarket = async (missionDescription: string, searchTerm: string): Promise<ScoutedCandidate[]> => {
  const prompt = `
    RECRUITEDGE RAPID SCOUT PROTOCOL. 
    TARGET ROLE: ${searchTerm}. 
    MISSION_CONTEXT: ${missionDescription}.
    
    ACTION: Perform a high-precision Google Search to identify 10 REAL, PROMINENT professionals currently working as or qualified for "${searchTerm}". 
    CRITICAL REQUIREMENTS:
    1. Every entry MUST have a verified 'sourceUrl' (LinkedIn, GitHub, or Portfolio).
    2. The 'role' property MUST strictly reflect the profile's professional title found during search.
    3. Ensure 'tags' include keywords related to "${searchTerm}".
    4. Focus on candidates with active digital footprints.
    
    Output JSON array of ScoutedCandidate.
  `;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            role: { type: Type.STRING },
            match: { type: Type.NUMBER },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            aiInsight: { type: Type.STRING },
            cv: { type: Type.STRING },
            sourceUrl: { type: Type.STRING },
            predictions: {
              type: Type.OBJECT,
              properties: {
                retention: { type: Type.NUMBER },
                performance: { type: Type.NUMBER },
                flightRisk: { type: Type.NUMBER }
              }
            }
          },
          required: ["name", "role", "match", "tags", "aiInsight", "cv", "sourceUrl"]
        }
      }
    }
  });
  
  try {
    const text = response.text || '[]';
    const results = JSON.parse(text);
    // Filter to ensure we only return results with valid URLs
    return Array.isArray(results) ? results.filter((c: any) => c.sourceUrl && c.sourceUrl.includes('http')) : [];
  } catch (e) {
    console.error("Scouting Error:", e);
    return [];
  }
};

export const compareCandidates = async (candidates: any[], mission: string): Promise<ComparisonResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Compare these candidates for mission: ${mission}. Candidates: ${JSON.stringify(candidates)}. Focus on differentiators. Output JSON.`,
    config: { 
      responseMimeType: "application/json",
      thinkingConfig: { thinkingBudget: 0 }
    }
  });
  return JSON.parse(response.text || '{}');
};

export const fetchRealtimeJobs = async (skills: string[], location: string): Promise<any[]> => {
  const prompt = `Quick search: 5 jobs for ${skills.join(', ')} in ${location}. JSON: {title, company, url, platform, matchReason}.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json"
    }
  });
  try { 
    const results = JSON.parse(response.text || '[]');
    return Array.isArray(results) ? results : [];
  } catch (e) { return []; }
};

export const generateAdaptiveInterviewQuestion = async (history: {question: string, answer: string}[], jobDescription: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Next adaptive Q for JD: ${jobDescription}. History: ${JSON.stringify(history)}. JSON {question, reasoning, speechPatternAnalysis}.`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || '{}');
};

export const getCoachResponse = async (message: string, history: any[]) => {
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    history: history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.text }] })),
    config: { systemInstruction: "Concise AI Career Mentor. 1 paragraph max." }
  });
  const response = await chat.sendMessage({ message });
  return response.text || "";
};

export const generateThankYouNote = async (company: string, role: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Thank you email for ${role} at ${company}.`
  });
  return response.text || '';
};

export const simulateCareerPath = async (current: string, target: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `5 year path ${current} to ${target}. JSON array of {year, role, focus, requiredSkills}.`,
    config: { responseMimeType: "application/json" }
  });
  try {
    const result = JSON.parse(response.text || '[]');
    return Array.isArray(result) ? result : [];
  } catch (e) { return []; }
};

export const getInterviewFeedback = async (question: string, answer: string, jd: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Feedback: Q: ${question} A: ${answer} JD: ${jd}.`
  });
  return response.text || "";
};

export const generateFullBio = async (data: AnalysisResult, resume: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Professional bio from summary: ${data.summary}. Max 100 words.`
  });
  return response.text || "";
};

export const generateRecruiterEmail = async (name: string, context: string, mission: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Recruiter outreach to ${name} for ${mission}. Context: ${context}.`
  });
  return response.text || "";
};

export const generateMarketHeatmap = async (mission: string): Promise<MarketNode[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze local and global market scarcity for skills associated with mission: ${mission}. 
    Provide a JSON array of MarketNode objects.`,
    config: { 
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            scarcity: { type: Type.NUMBER },
            avgSalary: { type: Type.STRING },
            demand: { type: Type.NUMBER }
          },
          required: ["name", "scarcity", "avgSalary", "demand"]
        }
      }
    }
  });
  try {
    const text = response.text || '[]';
    const result = JSON.parse(text);
    return Array.isArray(result) ? result : [];
  } catch (e) {
    console.error("Heatmap Error:", e);
    return [];
  }
};

export const predictTrends = async (industry: string): Promise<TrendPrediction[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `2026 trends ${industry}. JSON array of {skill, growthProjection, relevanceScore, reasoning}.`,
    config: { responseMimeType: "application/json" }
  });
  try {
    const result = JSON.parse(response.text || '[]');
    return Array.isArray(result) ? result : [];
  } catch (e) { return []; }
};

export const getNegotiationStrategy = async (offer: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Negotiation strategy: ${offer}.`
  });
  return response.text || "";
};
