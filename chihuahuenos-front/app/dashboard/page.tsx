'use client';
import { useState, useEffect } from 'react';
import { Card, CardBody } from '@nextui-org/react';
import { BiMap, BiReceipt, BiShield, BiIdCard } from 'react-icons/bi';
import Link from 'next/link';

function getUserFromCookie() {
  try {
    const match = document.cookie.match(/(?:^|;\s*)token=([^;]*)/);
    if (!match) return null;
    return JSON.parse(atob(match[1].split('.')[1]));
  } catch {
    return null;
  }
}

const allCards = [
  { href: '/dashboard/routes', icon: BiMap, title: 'Ver rutas', desc: 'Explora las rutas disponibles y compra tu boleto', color: 'bg-red-50 text-red-600', adminOnly: false },
  { href: '/dashboard/my-tickets', icon: BiReceipt, title: 'Mis boletos', desc: 'Consulta tus boletos comprados', color: 'bg-blue-50 text-blue-600', adminOnly: false },
  { href: '/dashboard/documents', icon: BiIdCard, title: 'Verificación ID', desc: 'Sube tu identificación oficial', color: 'bg-yellow-50 text-yellow-600', adminOnly: false },
  { href: '/dashboard/admin', icon: BiShield, title: 'Administrar', desc: 'Crear rutas y viajes', color: 'bg-green-50 text-green-600', adminOnly: true },
];

export default function DashboardPage() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const user = getUserFromCookie();
    setIsAdmin(user?.userRoles?.includes('admin') ?? false);
  }, []);

  const cards = allCards.filter((c) => !c.adminOnly || isAdmin);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Bienvenido 👋</h1>
      <p className="text-gray-500 mb-8">¿A dónde quieres viajar hoy?</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cards.map(({ href, icon: Icon, title, desc, color }) => (
          <Link key={href} href={href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer" isPressable>
              <CardBody className="p-6">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                  <Icon size={24} />
                </div>
                <h2 className="font-semibold text-gray-800 mb-1">{title}</h2>
                <p className="text-sm text-gray-500">{desc}</p>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
