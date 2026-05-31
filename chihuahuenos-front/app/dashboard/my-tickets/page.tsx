import { cookies } from 'next/headers';

async function getMyTickets(token: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tickets/my-tickets`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) return [];
  return res.json();
}

export default async function MyTicketsPage() {
  const token = cookies().get('token')?.value || '';
  const tickets = await getMyTickets(token);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Mis boletos</h1>
      {tickets.length === 0 ? (
        <p className="text-gray-500">No tienes boletos comprados aún.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {tickets.map((ticket: any) => (
            <div key={ticket.ticketId} className="bg-white p-6 rounded-xl shadow border-l-4 border-green-500">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold text-gray-800">{ticket.trip?.route?.routeName}</p>
                  <p className="text-gray-500 text-sm mt-1">📅 {ticket.trip?.departureDate} · ⏰ {ticket.trip?.departureTime}</p>
                  <p className="text-gray-400 text-xs mt-1">Asiento #{ticket.seatNumber}</p>
                </div>
                <div className="text-right">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">Comprado ✓</span>
                  <p className="text-lg font-bold text-gray-700 mt-1">${ticket.trip?.price} MXN</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}