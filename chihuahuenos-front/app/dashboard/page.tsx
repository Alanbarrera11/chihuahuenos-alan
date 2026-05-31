import { Card, CardBody } from '@nextui-org/react';
import { BiMap, BiReceipt, BiShield } from 'react-icons/bi';
import Link from 'next/link';

const cards = [
  { href: '/dashboard/routes', icon: BiMap, title: 'Ver rutas', desc: 'Explora las rutas disponibles y compra tu boleto', color: 'bg-red-50 text-red-600' },
  { href: '/dashboard/my-tickets', icon: BiReceipt, title: 'Mis boletos', desc: 'Consulta tus boletos comprados', color: 'bg-blue-50 text-blue-600' },
  { href: '/dashboard/admin', icon: BiShield, title: 'Administrar', desc: 'Crear rutas y viajes (solo admin)', color: 'bg-green-50 text-green-600' },
];

export default function DashboardPage() {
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