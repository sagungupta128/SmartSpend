import { Link } from 'react-router-dom';
import { Home, LayoutDashboard } from 'lucide-react';
import { AmbientParticles } from '../components/animations/AmbientParticles.jsx';
import { NotFoundIllustration } from '../components/common/FinanceIllustrations.jsx';

export const NotFoundPage = () => (
  <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#F2EFF4] px-4 py-12 text-center dark:bg-[#101B20]">
    <AmbientParticles />

    <div className="card animate-fade-up flex max-w-lg flex-col items-center px-8 py-10">
      <NotFoundIllustration className="h-48 w-64" />
      <p className="mt-2 text-xs font-bold uppercase tracking-widest text-[#76647F] dark:text-[#C5A477]">
        Error 404
      </p>
      <h1 className="mt-2 text-3xl font-bold text-[#332B39] dark:text-[#F2EDE4]">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-sm text-sm text-[#766E79] dark:text-[#A9B8B6]">
        This financial route does not exist or may have moved. Head back to your home page or live dashboard.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">
          <Home className="h-4 w-4" /> Return Home
        </Link>
        <Link to="/dashboard" className="btn-secondary">
          <LayoutDashboard className="h-4 w-4" /> Open Dashboard
        </Link>
      </div>
    </div>
  </div>
);
