import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="text-slate-800 antialiased min-h-screen bg-[#F8FAFC]">
      {/* GLOBAL NAVIGATION */}
      <nav className="fixed w-full z-50 glass transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-xl mr-3 shadow-lg">F</div>
              <span className="font-bold text-2xl tracking-tight text-slate-900">Flow<span className="text-primary">Builder</span></span>
            </div>
            
            <div className="hidden md:flex space-x-8 items-center">
              <a href="#features" className="text-slate-600 hover:text-primary font-medium transition">Features</a>
              <a href="#students" className="text-slate-600 hover:text-primary font-medium transition">For Students</a>
              <a href="#ecommerce" className="text-slate-600 hover:text-primary font-medium transition">E-Commerce</a>
            </div>

            <div className="hidden md:flex space-x-4 items-center">
              <button onClick={() => navigate('/login')} className="text-slate-600 font-medium hover:text-primary transition">Log in</button>
              <button onClick={() => navigate('/login')} className="bg-gradient-to-r from-primary to-secondary text-white px-6 py-2.5 rounded-full font-semibold hover:shadow-lg hover:scale-105 transition transform duration-200">
                Get Started Free
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <main className="page-transition pt-20">
        <section className="relative pt-20 pb-32 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-blue-50 text-primary font-semibold text-sm mb-8 border border-blue-100 shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse"></span>
              Now with Live Code Export for Students!
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8 leading-tight">
              Build your website. <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Export the code.</span>
            </h1>
            <p className="mt-4 text-xl text-slate-600 max-w-3xl mx-auto mb-10 leading-relaxed">
              The ultimate canvas editor designed for students, hackathon hackers, and e-commerce creators. Design visually, learn practically, and launch instantly.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button onClick={() => navigate('/login')} className="bg-slate-900 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-slate-800 hover:shadow-xl transition transform hover:-translate-y-1">
                Start Building Now <i className="fa-solid fa-arrow-right ml-2"></i>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}