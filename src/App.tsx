import { Routes, Route, Link, useLocation } from 'react-router';
import { Inspections } from './screens/Inspections';
import { InspectionDetail } from './screens/InspectionDetail';
import { InspectionReport } from './screens/InspectionReport';
import { MyInspections } from './screens/MyInspections';
import { PointDetail } from './screens/PointDetail';

const NAV_LINKS = [
  { to: '/', label: 'Inspections (main list + Quality Requirements)' },
  { to: '/my-inspections', label: 'My Inspections (standalone)' },
  { to: '/inspections/insp-1', label: 'Inspection Detail (insp-1)' },
  { to: '/inspections/insp-1/report', label: 'Inspection Report (insp-1)' },
];

function DevNav() {
  const location = useLocation();
  return (
    <div className="flex flex-wrap gap-2 border-b border-[#2a2d35] bg-[#0f1117] px-4 py-2">
      {NAV_LINKS.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            location.pathname === link.to
              ? 'bg-amber-400 text-[#0f1117]'
              : 'bg-[#1a1d26] text-[#9ca3af] hover:text-white'
          }`}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-[#13161e]">
      <DevNav />
      <Routes>
        <Route path="/" element={<Inspections />} />
        <Route path="/my-inspections" element={<MyInspections />} />
        <Route path="/inspections/:id" element={<InspectionDetail />} />
        <Route path="/inspections/:id/report" element={<InspectionReport />} />
        <Route path="/inspections/:id/points/:pointId" element={<PointDetail />} />
      </Routes>
    </div>
  );
}
