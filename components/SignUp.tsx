import React, { useState } from 'react';

interface SignUpProps {
  onStart: (username: string) => void;
}

const SignUp: React.FC<SignUpProps> = ({ onStart }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password) return;
    
    setLoading(true);
    // Simulate API delay
    setTimeout(() => {
        setLoading(false);
        onStart(username);
    }, 1200);
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-slate-950 relative overflow-hidden">
        {/* Background Atmosphere */}
        <div className="absolute inset-0 z-0">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-slate-900 to-black opacity-90"></div>
            <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] animate-pulse bg-cyan-900/10 rotate-12 blur-3xl"></div>
        </div>

        <div className="relative z-10 w-full max-w-md p-8 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-700 shadow-2xl">
            <div className="text-center mb-8">
                <h1 className="text-4xl font-black text-cyan-400 tracking-wider mb-2 uppercase drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]">
                    Ocean Guardian
                </h1>
                <p className="text-yellow-400 font-mono text-xs font-bold tracking-wider">⚠ STANDARD DIFFICULTY PROTOCOLS ACTIVE</p>
                <p className="text-cyan-200/60 font-mono text-sm mt-1">SECURE TERMINAL UPLINK // ENGAGE WITH CAUTION</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-cyan-500 uppercase tracking-widest ml-1">Pilot Callsign</label>
                    <input 
                        type="text" 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-3 text-cyan-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-mono"
                        placeholder="ENTER USERNAME"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-cyan-500 uppercase tracking-widest ml-1">Secure Email</label>
                    <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-3 text-cyan-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-mono"
                        placeholder="PILOT@FLEET.COM"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold text-cyan-500 uppercase tracking-widest ml-1">Access Key</label>
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-3 text-cyan-100 placeholder-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all font-mono"
                        placeholder="••••••••"
                    />
                </div>

                <button 
                    type="submit" 
                    disabled={loading || !username || !email || !password}
                    className={`w-full py-4 rounded-lg font-bold text-lg tracking-widest uppercase transition-all duration-300
                        ${loading 
                            ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-500 hover:to-blue-500 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] transform hover:scale-[1.02]'
                        }`}
                >
                    {loading ? 'Initializing...' : 'CONFIRM DEPLOYMENT'}
                </button>
            </form>

            <div className="mt-6 text-center">
                <p className="text-xs text-slate-500 font-mono">
                    By accessing the Guardian Network, you agree to the <span className="text-cyan-600 cursor-pointer hover:underline">Combat Protocols</span>.
                </p>
            </div>
        </div>
    </div>
  );
};

export default SignUp;