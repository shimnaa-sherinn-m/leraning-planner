import { useNavigate } from "react-router-dom";
import { BookOpen, Target, Clock, Trophy, ArrowRight, CheckCircle2, PlayCircle } from "lucide-react";

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-violet-200 selection:text-violet-900 overflow-x-hidden">
      
      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-xl border-b border-slate-200/50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <BookOpen className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 tracking-tight">
              StudyFlow
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-violet-600 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-violet-600 transition-colors">How it works</a>
            <a href="#testimonials" className="hover:text-violet-600 transition-colors">Testimonials</a>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate("/login")}
              className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
            >
              Sign in
            </button>
            <button 
              onClick={() => navigate("/register")}
              className="px-5 py-2.5 text-sm font-bold rounded-full bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-sm hover:shadow-md active:scale-95"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-violet-400/20 rounded-full blur-[100px] -z-10"></div>
        <div className="absolute top-40 -right-20 w-[600px] h-[600px] bg-fuchsia-400/10 rounded-full blur-[100px] -z-10"></div>

        <div className="max-w-7xl mx-auto px-6 text-center">
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-50 border border-violet-100 text-violet-700 text-sm font-medium mb-8 animate-fade-in-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
            </span>
            Meet the new standard for student productivity
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight leading-[1.1] mb-8 max-w-4xl mx-auto">
            Master your studies with <br className="hidden md:block"/>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600">
              effortless precision.
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            Stop juggling spreadsheets and generic to-do apps. StudyFlow provides everything you need to organize courses, track focus time, and achieve your learning goals—all in one beautiful workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <button 
              onClick={() => navigate("/register")}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-violet-600 text-white font-bold text-lg hover:bg-violet-700 transition-all shadow-[0_8px_30px_rgb(139,92,246,0.3)] hover:shadow-[0_8px_40px_rgb(139,92,246,0.5)] hover:-translate-y-1 flex items-center justify-center gap-2"
            >
              Start tracking for free <ArrowRight size={20} />
            </button>
            <button className="w-full sm:w-auto px-8 py-4 rounded-full bg-white text-slate-700 border border-slate-200 font-bold text-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
              <PlayCircle size={20} /> Watch Demo
            </button>
          </div>

          {/* Dashboard Preview Image */}
          <div className="relative mx-auto max-w-5xl">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-50 to-transparent z-10 bottom-[-2px]"></div>
            <div className="rounded-2xl border border-slate-200/60 shadow-2xl bg-white/50 backdrop-blur-sm p-2 transform perspective-[1000px] rotateX-[2deg]">
              <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-100">
                <img 
                  src="https://images.unsplash.com/photo-1611162617474-5b21e879e113?q=80&w=2000&auto=format&fit=crop" 
                  alt="Dashboard Preview" 
                  className="w-full h-auto opacity-90 mix-blend-multiply"
                />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* --- FEATURES SECTION --- */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          
          <div className="text-center mb-20 max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mb-6">
              Everything you need to succeed, perfectly integrated.
            </h2>
            <p className="text-lg text-slate-500">
              We've combined course management, task tracking, and focus timers into a single, cohesive workflow that actually makes you want to study.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100 hover:border-violet-200 transition-colors group">
              <div className="w-14 h-14 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Target size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Goal-Oriented Planning</h3>
              <p className="text-slate-500 leading-relaxed">
                Break down massive courses into manageable tasks. Set priorities, due dates, and visualize your progress as you march towards 100%.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100 hover:border-amber-200 transition-colors group">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Clock size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Focus Timers</h3>
              <p className="text-slate-500 leading-relaxed">
                Integrated Pomodoro timers right on your tasks. Log your actual study time and build an unbreakable habit of deep work.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100 hover:border-emerald-200 transition-colors group">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Trophy size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Gamified Growth</h3>
              <p className="text-slate-500 leading-relaxed">
                Earn XP for every minute you focus. Level up your profile, track your streaks, and turn studying from a chore into a game you can win.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* --- METRICS / SOCIAL PROOF --- */}
      <section className="py-20 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-slate-100">
            <div>
              <p className="text-4xl font-black text-slate-900 mb-2">50k+</p>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Active Students</p>
            </div>
            <div>
              <p className="text-4xl font-black text-slate-900 mb-2">2M+</p>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Tasks Completed</p>
            </div>
            <div>
              <p className="text-4xl font-black text-slate-900 mb-2">100k</p>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Hours Focused</p>
            </div>
            <div>
              <p className="text-4xl font-black text-slate-900 mb-2">4.9/5</p>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Average Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* --- CTA SECTION --- */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto bg-slate-900 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
          
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-600/30 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-fuchsia-600/30 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/3"></div>

          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-6">
              Ready to take control of your learning?
            </h2>
            <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
              Join thousands of students who have already transformed their academic lives with StudyFlow. It takes 30 seconds to sign up.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button 
                onClick={() => navigate("/register")}
                className="w-full sm:w-auto px-8 py-4 rounded-full bg-white text-slate-900 font-bold text-lg hover:bg-slate-100 transition-all hover:scale-105 active:scale-95"
              >
                Create your free account
              </button>
              <span className="text-slate-400 text-sm flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-400" /> No credit card required
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="py-12 border-t border-slate-200/60 bg-white text-center">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-center gap-2 mb-6">
            <BookOpen className="text-slate-400 w-5 h-5" />
            <span className="text-xl font-bold text-slate-900 tracking-tight">StudyFlow</span>
          </div>
          <p className="text-slate-500 text-sm mb-6">© {new Date().getFullYear()} StudyFlow Inc. All rights reserved.</p>
          <div className="flex justify-center gap-6 text-sm font-medium text-slate-400">
            <a href="#" className="hover:text-slate-900 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default LandingPage;