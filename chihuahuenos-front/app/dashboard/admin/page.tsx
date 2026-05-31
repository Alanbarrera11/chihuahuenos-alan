'use client';
import { useState, useEffect } from 'react';
import { Input, Button, Card, CardBody, CardHeader, Divider, Select, SelectItem } from '@nextui-org/react';

function getToken() {
  const match = document.cookie.match(/(?:^|;\s*)token=([^;]*)/);
  return match ? match[1] : '';
}

interface Route {
  routeId: number;
  routeName: string;
  origin: string;
  destination: string;
}

const RUTAS_PREDEFINIDAS = [
  { origin: 'Oaxaca', destination: 'Puebla', name: 'Oaxaca - Puebla' },
  { origin: 'Chihuahua', destination: 'Nuevo León', name: 'Chihuahua - Nuevo León' },
  { origin: 'Baja California Norte', destination: 'Baja California Sur', name: 'BCN - BCS' },
  { origin: 'Chihuahua', destination: 'CDMX', name: 'Chihuahua - CDMX' },
];

const HORARIOS = [
  '06:00', '08:00', '10:00', '12:00',
  '14:00', '16:00', '18:00', '20:00', '22:00',
];

export default function AdminPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [routeName, setRouteName] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [price, setPrice] = useState('');
  const [seats, setSeats] = useState('');
  const [routeMsg, setRouteMsg] = useState('');
  const [tripMsg, setTripMsg] = useState('');
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [loadingTrip, setLoadingTrip] = useState(false);

  const fetchRoutes = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/routes`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setRoutes(data); });
  };

  useEffect(() => { fetchRoutes(); }, []);

  const fillPredefined = (idx: string) => {
    const r = RUTAS_PREDEFINIDAS[parseInt(idx)];
    if (r) { setRouteName(r.name); setOrigin(r.origin); setDestination(r.destination); }
  };

  const createRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingRoute(true);
    setRouteMsg('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/routes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ routeName, origin, destination }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setRouteMsg(`✅ Ruta "${data.routeName}" creada con ID: ${data.routeId}`);
      setRouteName(''); setOrigin(''); setDestination('');
      fetchRoutes();
    } catch (err: any) {
      setRouteMsg(`❌ ${err.message}`);
    } finally {
      setLoadingRoute(false);
    }
  };

  const createTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingTrip(true);
    setTripMsg('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/trips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({
          departureDate: date,
          departureTime: time,
          price: parseFloat(price),
          totalSeats: parseInt(seats),
          routeId: parseInt(selectedRouteId),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message.join(', ') : data.message);
      setTripMsg(`✅ Viaje creado correctamente`);
      setDate(''); setTime(''); setPrice(''); setSeats(''); setSelectedRouteId('');
    } catch (err: any) {
      setTripMsg(`❌ ${err.message}`);
    } finally {
      setLoadingTrip(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Panel de administración</h1>
      <p className="text-gray-500 mb-6">Solo usuarios con rol admin pueden crear rutas y viajes</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Crear ruta */}
        <Card>
          <CardHeader className="pb-0 pt-4 px-6">
            <h2 className="text-lg font-semibold">Crear ruta</h2>
          </CardHeader>
          <Divider className="mt-3" />
          <CardBody className="px-6 pb-6">
            <div className="mb-4">
              <p className="text-xs text-gray-500 mb-2">Rutas predefinidas del proyecto:</p>
              <div className="flex flex-col gap-1">
                {RUTAS_PREDEFINIDAS.map((r, i) => (
                  <button key={i} onClick={() => fillPredefined(String(i))}
                    className="text-left text-xs bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-lg transition">
                    {r.name}
                  </button>
                ))}
              </div>
            </div>
            <form onSubmit={createRoute} className="flex flex-col gap-3">
              <Input label="Nombre de la ruta" value={routeName} onChange={(e) => setRouteName(e.target.value)} size="sm" isRequired />
              <Input label="Origen" value={origin} onChange={(e) => setOrigin(e.target.value)} size="sm" isRequired />
              <Input label="Destino" value={destination} onChange={(e) => setDestination(e.target.value)} size="sm" isRequired />
              <Button type="submit" color="danger" isLoading={loadingRoute}>Crear ruta</Button>
            </form>
            {routeMsg && <p className="mt-3 text-sm font-medium">{routeMsg}</p>}
          </CardBody>
        </Card>

        {/* Crear viaje */}
        <Card>
          <CardHeader className="pb-0 pt-4 px-6">
            <h2 className="text-lg font-semibold">Crear viaje</h2>
          </CardHeader>
          <Divider className="mt-3" />
          <CardBody className="px-6 pb-6">
            <form onSubmit={createTrip} className="flex flex-col gap-3">
              <Select
                label="Ruta"
                placeholder="Selecciona una ruta"
                selectedKeys={selectedRouteId ? [selectedRouteId] : []}
                onSelectionChange={(keys) => setSelectedRouteId(Array.from(keys)[0] as string)}
                size="sm"
                isRequired
              >
                {routes.map((r) => (
                  <SelectItem key={String(r.routeId)} value={String(r.routeId)}>
                    {r.routeName} (ID: {r.routeId})
                  </SelectItem>
                ))}
              </Select>
              <Input
                label="Fecha de salida"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                size="sm"
                isRequired
                min={new Date().toISOString().split('T')[0]}
              />
              <Select
                label="Hora de salida"
                placeholder="Selecciona un horario"
                selectedKeys={time ? [time] : []}
                onSelectionChange={(keys) => setTime(Array.from(keys)[0] as string)}
                size="sm"
                isRequired
              >
                {HORARIOS.map((h) => (
                  <SelectItem key={h} value={h}>
                    {h}
                  </SelectItem>
                ))}
              </Select>
              <Input label="Precio (MXN)" type="number" min="50" value={price} onChange={(e) => setPrice(e.target.value)} size="sm" isRequired placeholder="Mín. $50" />
              <Input label="Asientos" type="number" min="1" max="20" value={seats} onChange={(e) => setSeats(e.target.value)} size="sm" isRequired placeholder="Máx. 20" />
              <Button type="submit" color="danger" isLoading={loadingTrip} isDisabled={!selectedRouteId}>
                Crear viaje
              </Button>
            </form>
            {tripMsg && <p className="mt-3 text-sm font-medium">{tripMsg}</p>}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}