import { cookies } from 'next/headers';
import Link from 'next/link';

async function getTrips(routeId: string, token: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/trips/route/${routeId}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) return [];
  return res.json();
}

export default async function TripsPage({ params }: { params: { routeId: string } }) {
  const token = cookies().get('token')?.value || '';
  const trips = await getTrips(params.routeId, token);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Viajes disponibles</h1>
      {trips.length === 0 ? (
        <p className="text-gray-500">No hay viajes programados para esta ruta.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {trips.map((trip: any) => (
            <Link key={trip.tripId} href={`/dashboard/seats/${trip.tripId}`}>
              <div className="bg-white p-6 rounded-xl shadow hover:shadow-md transition cursor-pointer">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-gray-800">{trip.route?.routeName}</p>
                    <p className="text-gray-500 text-sm mt-1">📅 {trip.departureDate} · ⏰ {trip.departureTime}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-red-600">${trip.price} MXN</p>
                    <p className="text-gray-400 text-sm">{trip.availableSeats} asientos disponibles</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}