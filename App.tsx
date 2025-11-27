import React, { useState } from 'react';
import OceanGuardian from './components/OceanGuardian';
import SignUp from './components/SignUp';

const App: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [username, setUsername] = useState('');

  const handleStartGame = (name: string) => {
    setUsername(name);
    setIsPlaying(true);
  };

  return (
    <div className="w-full h-screen bg-black text-white overflow-hidden font-sans">
      {!isPlaying ? (
        <SignUp onStart={handleStartGame} />
      ) : (
        <OceanGuardian />
      )}
    </div>
  );
};

export default App;