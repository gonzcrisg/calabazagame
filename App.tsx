import React from 'react';
import { GameCanvas } from './components/GameCanvas';

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-orange-500 selection:text-white">
      <GameCanvas />
    </div>
  );
}

export default App;