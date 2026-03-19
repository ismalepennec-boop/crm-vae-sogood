import React from 'react';
import { NavLink } from 'react-router-dom';
import { GraduationCap, LayoutDashboard, Users, Columns3, Calendar, BookOpen, BarChart3, Scale, ClipboardList, Award } from 'lucide-react';
import { useCRM } from '../context/CRMContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/prospects', label: 'Prospects', icon: Users },
  { to: '/pipeline', label: 'Pipeline', icon: Columns3 },
  { to: '/entretiens', label: 'Entretiens', icon: Calendar },
  { to: '/stagiaires', label: 'Stagiaires', icon: GraduationCap },
  { to: '/parcours-vae', label: 'Parcours VAE', icon: BarChart3 },
  { to: '/jurys', label: 'Jurys', icon: Scale },
  { to: '/questionnaires', label: 'Questionnaires', icon: ClipboardList },
  { to: '/qualite', label: 'Qualité', icon: Award },
];

const avatarColors = [
  'bg-blue-500',
  'bg-emerald-500',
  'bg-purple-500',
  'bg-amber-500',
];

const Sidebar = () => {
  const { conseillers } = useCRM();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen p-4 flex flex-col">
      <div className="flex items-center justify-center px-2 mb-8">
        <img src="/logo-sogood.png" alt="SoGood Formation" className="h-20 w-auto object-contain" />
      </div>

      <nav className="flex-1 space-y-0.5">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600 pl-2'
                  : 'text-gray-600 hover:bg-gray-50'
              }`
            }
          >
            <item.icon className="w-4.5 h-4.5" />
            <span className="hidden lg:inline">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6 border-t border-gray-200">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 mb-3">
          Conseillers
        </h4>
        <ul className="space-y-2">
          {conseillers.map((conseiller, index) => (
            <li key={conseiller.id} className="flex items-center gap-3 px-2 py-1.5">
              <span
                className={`w-8 h-8 rounded-full ${avatarColors[index % avatarColors.length]} text-white text-xs font-bold flex items-center justify-center flex-shrink-0`}
              >
                {conseiller.avatar}
              </span>
              <div className="hidden lg:block min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">{conseiller.nom}</p>
                <p className="text-xs text-gray-400 truncate">{conseiller.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
};

export default Sidebar;
