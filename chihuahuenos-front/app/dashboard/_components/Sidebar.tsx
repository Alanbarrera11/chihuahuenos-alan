'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';

function getUserFromCookie() {
  try {
    const match = document.cookie.match(/(?:^|;\s*)token=([^;]*)/);
    if (!match) return null;
    return JSON.parse(atob(match[1].split('.')[1]));
  } catch {
    return null;
  }
}

const publicLinks = [
  { href: '/dashboard', label: '🏠 Inicio' },
  { href: '/dashboard/routes', label: '🗺️ Rutas disponibles' },
  { href: '/dashboard/my-tickets', label: '🎫 Mis boletos' },
  { href: '/dashboard/documents', label: '📄 Verificación ID' },
];

const adminLinks = [
  { href: '/dashboard/admin', label: '⚙️ Administrar' },
];

export function Sidebar() {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setUser(getUserFromCookie());
  }, []);

  const isAdmin = user?.userRoles?.includes('admin');

  const links = isAdmin ? [...publicLinks, ...adminLinks] : publicLinks;

  const handleLogout = () => {
    document.cookie = 'token=; path=/; max-age=0';
    window.location.href = '/login';
  };

  return (
    <aside style={{ width: '240px', minHeight: '100vh', backgroundColor: '#b91c1c', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '24px 20px', borderBottom: '1px solid #991b1b' }}>
        <div style={{ color: 'white', fontWeight: 'bold', fontSize: '18px' }}>🚌 Chihuahueños</div>
        <div style={{ color: '#fca5a5', fontSize: '12px', marginTop: '4px' }}>
          {isAdmin ? '👑 Administrador' : '🎫 Cliente'}
        </div>
      </div>
      <nav style={{ flex: 1, padding: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {links.map(({ href, label }) => (
          <Link key={href} href={href} style={{
            display: 'block', padding: '10px 16px', borderRadius: '8px', textDecoration: 'none',
            color: pathname === href ? '#b91c1c' : '#fee2e2',
            backgroundColor: pathname === href ? 'white' : 'transparent',
            fontWeight: pathname === href ? '600' : '400',
            fontSize: '14px',
          }}>
            {label}
          </Link>
        ))}
      </nav>
      <div style={{ padding: '16px', borderTop: '1px solid #991b1b' }}>
        <div style={{ color: '#fca5a5', fontSize: '12px', paddingLeft: '16px', marginBottom: '8px' }}>
          {user?.userEmail}
        </div>
        <button onClick={handleLogout} style={{
          width: '100%', padding: '10px 16px', borderRadius: '8px', border: 'none',
          backgroundColor: 'transparent', color: '#fca5a5', cursor: 'pointer',
          fontSize: '14px', textAlign: 'left',
        }}>
          🚪 Cerrar sesión
        </button>
      </div>
    </aside>
  );
}