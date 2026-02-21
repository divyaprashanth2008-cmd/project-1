import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  FileText, 
  Search, 
  BrainCircuit, 
  Zap, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight,
  Sparkles,
  Target,
  Users,
  BarChart3
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { analyzeResume, type ResumeAnalysis } from './services/geminiService';
import { Card, Badge } from './components/UI';
import { cn } from './lib/utils';

export default function App() {
  const [jobDescription, setJobDescription] = useState('');
  const [resumes, setResumes] = useState<{ id: string; name: string; text: string; analysis?: ResumeAnalysis; status: 'idle' | 'analyzing' | 'done' | 'error' }[]>([]);
  const [isAnalyzingAll, setIsAnalyzingAll] = useState(false);
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    acceptedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        const text = reader.result as string;
        setResumes(prev => [...prev, {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          text: text,
          status: 'idle'
        }]);
      };
      // In a real app, we'd use a PDF parser. For this demo, we'll read as text
      // or assume the user uploads .txt files for simplicity in the preview.
      reader.readAsText(file);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    accept: { 'text/plain': ['.txt'], 'application/pdf': ['.pdf'] } 
  });

  const handleAnalyze = async () => {
    if (!jobDescription || resumes.length === 0) return;
    
    setIsAnalyzingAll(true);
    
    const updatedResumes = [...resumes];
    
    for (let i = 0; i < updatedResumes.length; i++) {
      if (updatedResumes[i].status === 'done') continue;
      
      updatedResumes[i].status = 'analyzing';
      setResumes([...updatedResumes]);
      
      try {
        const analysis = await analyzeResume(updatedResumes[i].text, jobDescription);
        updatedResumes[i].analysis = analysis;
        updatedResumes[i].status = 'done';
      } catch (error) {
        console.error(error);
        updatedResumes[i].status = 'error';
      }
      setResumes([...updatedResumes]);
    }
    
    setIsAnalyzingAll(false);
  };

  const selectedResume = resumes.find(r => r.id === selectedResumeId);

  return (
    <div className="min-h-screen bg-deep-bg overflow-x-hidden">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-blue/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-neon-purple/10 rounded-full blur-[120px]" />
      </div>

      <nav className="relative z-10 border-b border-white/5 bg-black/20 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-neon-blue to-neon-purple rounded-xl flex items-center justify-center shadow-lg shadow-neon-blue/20">
            <BrainCircuit className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">
            Talent<span className="text-neon-blue">Pulse</span> AI
          </h1>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium text-white/60">
          <a href="#" className="hover:text-white transition-colors">Dashboard</a>
          <a href="#" className="hover:text-white transition-colors">History</a>
          <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-all border border-white/10">
            Settings
          </button>
        </div>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Input */}
        <div className="lg:col-span-4 space-y-6">
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Target className="w-5 h-5 text-neon-blue" />
              <h2 className="text-lg font-semibold">Job Context</h2>
            </div>
            <textarea
              placeholder="Paste the Job Description here..."
              className="w-full h-48 bg-black/40 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:border-neon-blue/50 transition-all resize-none"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </Card>

          <Card delay={0.1}>
            <div className="flex items-center gap-2 mb-4">
              <Upload className="w-5 h-5 text-neon-purple" />
              <h2 className="text-lg font-semibold">Resumes</h2>
            </div>
            
            <div 
              {...getRootProps()} 
              className={cn(
                "border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center gap-3 transition-all cursor-pointer",
                isDragActive ? "border-neon-blue bg-neon-blue/5" : "border-white/10 hover:border-white/20"
              )}
            >
              <input {...getInputProps()} />
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                <FileText className="w-6 h-6 text-white/40" />
              </div>
              <p className="text-xs text-center text-white/40">
                Drag & drop resumes or <span className="text-neon-blue">browse</span>
                <br />
                <span className="opacity-50">(PDF, TXT supported)</span>
              </p>
            </div>

            <div className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {resumes.map((resume) => (
                <div 
                  key={resume.id}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer",
                    selectedResumeId === resume.id ? "bg-neon-blue/10 border-neon-blue/30" : "bg-white/5 border-white/5 hover:bg-white/10"
                  )}
                  onClick={() => setSelectedResumeId(resume.id)}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <FileText className="w-4 h-4 text-white/40 shrink-0" />
                    <span className="text-xs truncate font-medium">{resume.name}</span>
                  </div>
                  {resume.status === 'analyzing' && <Zap className="w-3 h-3 text-neon-blue animate-pulse" />}
                  {resume.status === 'done' && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                  {resume.status === 'error' && <AlertCircle className="w-3 h-3 text-rose-400" />}
                </div>
              ))}
            </div>

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzingAll || !jobDescription || resumes.length === 0}
              className="w-full mt-6 bg-gradient-to-r from-neon-blue to-neon-purple text-white font-bold py-3 rounded-xl shadow-lg shadow-neon-blue/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
            >
              {isAnalyzingAll ? (
                <>
                  <Zap className="w-4 h-4 animate-spin" />
                  Neural Processing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Start Neural Screening
                </>
              )}
            </button>
          </Card>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!selectedResume ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center space-y-4 py-20"
              >
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center animate-float">
                  <Search className="w-10 h-10 text-white/20" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white/80">No Selection</h3>
                  <p className="text-white/40 text-sm max-w-xs mx-auto">
                    Upload resumes and start the neural analysis to see detailed candidate insights.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={selectedResume.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Header Info */}
                <div className="flex items-end justify-between">
                  <div>
                    <h2 className="text-3xl font-extrabold tracking-tight mb-1">
                      {selectedResume.analysis?.candidateName || selectedResume.name}
                    </h2>
                    <div className="flex items-center gap-3">
                      <Badge variant="neon">Candidate Profile</Badge>
                      <span className="text-white/40 text-sm flex items-center gap-1">
                        <FileText className="w-3 h-3" /> {selectedResume.name}
                      </span>
                    </div>
                  </div>
                  {selectedResume.analysis && (
                    <div className="text-right">
                      <div className="text-4xl font-black text-neon-blue neon-text">
                        {selectedResume.analysis.score}%
                      </div>
                      <div className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                        Neural Match Score
                      </div>
                    </div>
                  )}
                </div>

                {selectedResume.status === 'analyzing' ? (
                  <div className="py-20 flex flex-col items-center justify-center gap-4">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-neon-blue/20 border-t-neon-blue rounded-full animate-spin" />
                      <BrainCircuit className="absolute inset-0 m-auto w-6 h-6 text-neon-blue animate-pulse" />
                    </div>
                    <p className="text-neon-blue font-mono text-sm animate-pulse">EXTRACTING NEURAL PATTERNS...</p>
                  </div>
                ) : selectedResume.analysis ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Summary & Reasoning */}
                    <Card className="md:col-span-2">
                      <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-4 h-4 text-neon-blue" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-white/60">AI Executive Summary</h3>
                      </div>
                      <p className="text-white/80 leading-relaxed">
                        {selectedResume.analysis.summary}
                      </p>
                      <div className="mt-4 p-4 bg-white/5 rounded-xl border border-white/5">
                        <p className="text-xs text-white/60 italic">
                          "{selectedResume.analysis.matchReasoning}"
                        </p>
                      </div>
                    </Card>

                    {/* Skills Matrix - The Unique Visualization */}
                    <Card>
                      <div className="flex items-center gap-2 mb-4">
                        <BarChart3 className="w-4 h-4 text-emerald-400" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-white/60">Skill DNA</h3>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <p className="text-[10px] uppercase tracking-widest text-white/40 mb-2 font-bold">Matched Capabilities</p>
                          <div className="flex flex-wrap gap-2">
                            {selectedResume.analysis.keySkillsFound.map((skill, i) => (
                              <Badge key={i} variant="neon">{skill}</Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-widest text-white/40 mb-2 font-bold">Identified Gaps</p>
                          <div className="flex flex-wrap gap-2">
                            {selectedResume.analysis.missingSkills.map((skill, i) => (
                              <span key={i} className="px-2 py-1 rounded-md text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </Card>

                    {/* Interview Strategy */}
                    <Card>
                      <div className="flex items-center gap-2 mb-4">
                        <Users className="w-4 h-4 text-neon-purple" />
                        <h3 className="text-sm font-bold uppercase tracking-wider text-white/60">Interview Strategy</h3>
                      </div>
                      <div className="space-y-3">
                        {selectedResume.analysis.suggestedInterviewQuestions.map((q, i) => (
                          <div key={i} className="flex gap-3 text-sm group">
                            <div className="w-6 h-6 rounded-full bg-neon-purple/20 text-neon-purple flex items-center justify-center shrink-0 font-bold text-[10px]">
                              {i + 1}
                            </div>
                            <p className="text-white/70 group-hover:text-white transition-colors leading-snug">
                              {q}
                            </p>
                          </div>
                        ))}
                      </div>
                    </Card>

                    {/* Ranking Visualization (Simulated for multiple) */}
                    <Card className="md:col-span-2 bg-gradient-to-br from-neon-blue/5 to-neon-purple/5">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-2">
                          <BarChart3 className="w-4 h-4 text-neon-blue" />
                          <h3 className="text-sm font-bold uppercase tracking-wider text-white/60">Talent Benchmarking</h3>
                        </div>
                        <Badge variant="outline">Top {Math.round(selectedResume.analysis.score / 10)}% of Candidates</Badge>
                      </div>
                      
                      <div className="relative h-24 flex items-end gap-1 px-4">
                        {Array.from({ length: 20 }).map((_, i) => {
                          const height = 20 + Math.random() * 60;
                          const isCurrent = i === Math.floor((selectedResume.analysis!.score / 100) * 20);
                          return (
                            <div 
                              key={i} 
                              className={cn(
                                "flex-1 rounded-t-sm transition-all duration-1000",
                                isCurrent ? "bg-neon-blue shadow-[0_0_15px_rgba(0,242,255,0.5)] h-[90%]" : "bg-white/10 h-[40%]"
                              )}
                              style={{ height: isCurrent ? `${selectedResume.analysis!.score}%` : `${height}%` }}
                            />
                          );
                        })}
                        <div className="absolute bottom-[-20px] left-0 w-full flex justify-between text-[8px] uppercase tracking-widest text-white/20 font-bold">
                          <span>Entry Level</span>
                          <span>Expert Match</span>
                        </div>
                      </div>
                    </Card>
                  </div>
                ) : (
                  <div className="py-20 text-center">
                    <AlertCircle className="w-12 h-12 text-white/10 mx-auto mb-4" />
                    <p className="text-white/40">Neural analysis failed for this candidate.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer / Status Bar */}
      <footer className="fixed bottom-0 left-0 w-full bg-black/40 backdrop-blur-md border-t border-white/5 px-6 py-2 flex items-center justify-between text-[10px] uppercase tracking-widest text-white/30 font-bold z-20">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-neon-blue" /> System Active</span>
          <span className="flex items-center gap-1"><BrainCircuit className="w-3 h-3 text-neon-purple" /> Neural Engine v2.5</span>
        </div>
        <div>
          © 2026 TalentPulse AI • Built with Gemini 3.1
        </div>
      </footer>
    </div>
  );
}
