import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import WorkoutLog from './pages/WorkoutLog';
import WorkoutSession from './pages/WorkoutSession';
import ExerciseLibrary from './pages/ExerciseLibrary';
import Progress from './pages/Progress';
import Nutrition from './pages/Nutrition';
import BodyStats from './pages/BodyStats';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="workouts" element={<WorkoutLog />} />
          <Route path="workouts/new" element={<WorkoutSession />} />
          <Route path="workouts/:id" element={<WorkoutSession />} />
          <Route path="exercises" element={<ExerciseLibrary />} />
          <Route path="progress" element={<Progress />} />
          <Route path="nutrition" element={<Nutrition />} />
          <Route path="nutrition/:date" element={<Nutrition />} />
          <Route path="body" element={<BodyStats />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
