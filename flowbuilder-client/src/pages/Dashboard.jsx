import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/project/user/${userId}`);
        const data = await res.json();
        if (data.success) setProjects(data.projects);
      // eslint-disable-next-line no-unused-vars
      } catch (err) {
        console.error("Failed to fetch projects");
      }
    };
    if (userId) fetchProjects();
  }, [userId]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="page-transition min-h-screen bg-[#F1F5F9] flex flex-col md:flex-row text-slate-800">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex flex-col shadow-sm hidden md:flex min-h-screen">
        <div className="h-20 flex items-center px-6 border-b border-slate-100 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-sm mr-2">F</div>
          <span className="font-bold text-xl text-slate-900">FlowBuilder</span>
        </div>
        <div className="p-4 flex-grow">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">Menu</p>
          <nav className="space-y-1">
            <a href="#" className="flex items-center px-4 py-3 bg-blue-50 text-primary rounded-xl font-medium transition">
              <i className="fa-solid fa-house w-6 text-center mr-2"></i> Dashboard
            </a>
            <button onClick={handleLogout} className="w-full flex items-center px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl font-medium transition mt-8">
              <i className="fa-solid fa-right-from-bracket w-6 text-center mr-2"></i> Logout
            </button>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-end px-8 z-10">
          <button onClick={() => navigate('/editor', { state: { projectData: null } })} className="bg-gradient-to-r from-primary to-secondary text-white px-5 py-2.5 rounded-full font-semibold shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition flex items-center gap-2">
            <i className="fa-solid fa-plus"></i> New Project
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-8 no-scrollbar">
          <div className="mb-8">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Welcome back! 👋</h1>
            <p className="text-slate-500 mt-1">What are we building today?</p>
          </div>

          <h2 className="text-lg font-bold text-slate-800 mb-4">Quick Start</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div onClick={() => navigate('/editor', { state: { projectData: null } })} className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 shadow-sm hover:shadow-lg transition cursor-pointer group relative overflow-hidden text-white">
              <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-xl mb-4 group-hover:rotate-90 transition duration-300">
                <i className="fa-solid fa-plus"></i>
              </div>
              <h3 className="font-bold text-lg">Blank Canvas</h3>
              <p className="text-sm text-slate-300 mt-1 line-clamp-2">Start from scratch and build your exact vision block by block.</p>
            </div>
          </div>

          <h2 className="text-lg font-bold text-slate-800 mb-4">Your Recent Projects</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {projects.map((project) => (
              <div key={project._id} onClick={() => navigate('/editor', { state: { projectData: project } })} className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-xl transition duration-300 group cursor-pointer">
                <div className="h-32 bg-slate-100 flex items-center justify-center text-4xl group-hover:bg-blue-50 transition">📄</div>
                <div className="p-4">
                  <h4 className="font-bold text-slate-800">{project.projectName}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">Last updated: {new Date(project.updatedAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}