import { Routes, Route } from 'react-router-dom';
import { Nav } from './components/Nav';
import { Compose } from './pages/Compose';
import { Presets } from './pages/Presets';
import { Schedule } from './pages/Schedule';

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-neutral-800 px-6 py-4">
        <h1 className="text-xl font-bold">Vestaboard Control</h1>
      </header>
      <Nav />
      <Routes>
        <Route path="/" element={<Compose />} />
        <Route path="/presets" element={<Presets />} />
        <Route path="/schedule" element={<Schedule />} />
      </Routes>
    </div>
  );
}
