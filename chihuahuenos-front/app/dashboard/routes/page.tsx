import { cookies } from 'next/headers';
import { Card, CardBody, Chip } from '@nextui-org/react';
import Link from 'next/link';
import { BiMap } from 'react-icons/bi';

async function getRoutes(token: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/routes`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) return [];
  return res.json();
}

export default async function RoutesPage() {
  const token = cookies().get('token')?.value || '';
  const routes = await getRoutes(token);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Rutas disponibles</h1>
      <p className="text-gray-500 mb-6">Selecciona una ruta para ver los viajes disponibles</p>

      {routes.length === 0 ? (
        <Card>
          <CardBody className="py-12 text-center">
            <BiMap size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No hay rutas disponibles</p>
            <p className="text-gray-400 text-sm mt-1">El administrador debe crear rutas primero</p>
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {routes.map((route: any) => (
            <Link key={route.routeId} href={`/dashboard/trips/${route.routeId}`}>
              <Card isPressable className="hover:shadow-md transition-shadow w-full">
                <CardBody className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-lg font-semibold text-gray-800 mb-2">{route.routeName}</h2>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span className="font-medium text-gray-700">{route.origin}</span>
                        <span>→</span>
                        <span className="font-medium text-gray-700">{route.destination}</span>
                      </div>
                    </div>
                    <Chip color="success" variant="flat" size="sm">Activa</Chip>
                  </div>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}