import  { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      
      if (data.success && isLogin) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', data.userId);
        navigate('/dashboard');
      } else if (data.success && !isLogin) {
        alert('Registration successful! Please log in.');
        setIsLogin(true);
        setPassword('');
      } else {
        setError(data.message);
      }
    // eslint-disable-next-line no-unused-vars
    } catch (err) {
      setError("Server connection failed. Is your backend running?");
    }
  };

  return (
    <div 
      className="min-h-screen flex justify-center items-center font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif] text-white px-4"
      style={{ background: 'radial-gradient(circle at 50% -20%, #2b2b36, #121214)' }}
    >
      <div 
        className="w-full max-w-[420px] bg-[#1c1c21] p-[40px] rounded-[16px] border border-[#2e2e36]"
        style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.05)' }}
      >
        
        {/* Header */}
        <div className="text-center mb-[32px]">
          <h1 className="text-[24px] font-semibold tracking-[-0.5px] mb-[8px]">FlowBuilder Pro</h1>
          <p className="text-[14px] text-[#9ca3af]">
            {isLogin ? 'Welcome back. Enter your credentials.' : 'Create your free student account.'}
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-900/50 border border-red-500/50 text-red-200 p-3 rounded-lg mb-6 text-sm text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-[20px]">
            <label className="block text-[12px] font-semibold text-[#d1d5db] mb-[8px] uppercase tracking-[0.5px]">
              Email Address
            </label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@university.edu" 
              required
              className="w-full px-[16px] py-[14px] bg-[#141417] border border-[#374151] rounded-[8px] text-[#f3f4f6] text-[15px] transition-all duration-200 placeholder:text-[#6b7280] focus:outline-none focus:border-[#3b82f6] focus:ring-[3px] focus:ring-[#3b82f6]/20"
            />
          </div>

          <div className="mb-[20px]">
            <div className="flex justify-between items-center mb-[8px]">
              <label className="block text-[12px] font-semibold text-[#d1d5db] uppercase tracking-[0.5px]">
                Password
              </label>
              {isLogin && (
                <a href="#" className="text-[12px] text-[#60a5fa] font-medium hover:text-[#93c5fd] hover:underline transition-colors">
                  Forgot?
                </a>
              )}
            </div>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              required
              className="w-full px-[16px] py-[14px] bg-[#141417] border border-[#374151] rounded-[8px] text-[#f3f4f6] text-[15px] transition-all duration-200 placeholder:text-[#6b7280] focus:outline-none focus:border-[#3b82f6] focus:ring-[3px] focus:ring-[#3b82f6]/20"
            />
          </div>

          <button 
            type="submit" 
            className="w-full mt-[8px] p-[14px] bg-[#3b82f6] text-white rounded-[8px] text-[15px] font-semibold cursor-pointer transition-all duration-200 hover:bg-[#2563eb] active:scale-[0.98]"
          >
            {isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>

        {/* Footer Toggle */}
        <div className="text-center mt-[24px] text-[14px] text-[#9ca3af]">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            type="button"
            onClick={() => setIsLogin(!isLogin)} 
            className="text-[#60a5fa] font-medium ml-[4px] hover:text-[#93c5fd] hover:underline transition-colors"
          >
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </div>

      </div>
    </div>
  );
}