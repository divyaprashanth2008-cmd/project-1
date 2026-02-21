import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ResumeAnalysis {
  score: number;
  matchReasoning: string;
  keySkillsFound: string[];
  missingSkills: string[];
  candidateName: string;
  summary: string;
  suggestedInterviewQuestions: string[];
}

export async function analyzeResume(resumeText: string, jobDescription: string): Promise<ResumeAnalysis> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    You are an expert technical recruiter. Analyze the following resume against the provided job description.
    
    Job Description:
    ${jobDescription}
    
    Resume Text:
    ${resumeText}
    
    Provide a detailed analysis in JSON format.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER, description: "A match score from 0 to 100" },
          matchReasoning: { type: Type.STRING, description: "Explanation of why the candidate matches or doesn't" },
          keySkillsFound: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of skills found in resume that match JD" },
          missingSkills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Critical skills from JD missing in resume" },
          candidateName: { type: Type.STRING, description: "Name of the candidate" },
          summary: { type: Type.STRING, description: "A brief professional summary of the candidate" },
          suggestedInterviewQuestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-4 tailored interview questions based on their profile and the JD" }
        },
        required: ["score", "matchReasoning", "keySkillsFound", "missingSkills", "candidateName", "summary", "suggestedInterviewQuestions"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}
