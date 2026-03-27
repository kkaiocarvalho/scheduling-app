import { Link, useNavigate } from 'react-router-dom';
import { clearToken } from '../api/client';

export function AppShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();

  function handleLogout() {
    clearToken();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1>Scheduling App</h1>
        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/book">Novo agendamento</Link>
        </nav>
        <button onClick={handleLogout} className="secondary-button">
          Sair
        </button>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
