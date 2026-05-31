'use client';
import { useState, useEffect, useRef } from 'react';
import { Button, Card, CardBody, Chip } from '@nextui-org/react';
import { useRouter } from 'next/navigation';
import { io, Socket } from 'socket.io-client';

interface Ticket {
  ticketId: string;
  seatNumber: number;
  status: 'available' | 'reserved' | 'purchased';
}

interface Trip {
  tripId: string;
  departureDate: string;
  departureTime: string;
  price: number;
  route: { routeName: string; origin: string; destination: string };
}

function getToken() {
  const match = document.cookie.match(/(?:^|;\s*)token=([^;]*)/);
  return match ? match[1] : '';
}

function authHeaders() {
  const token = getToken();
  if (!token) { document.cookie = 'token=; path=/; max-age=0'; window.location.href = '/login'; }
  return { Authorization: `Bearer ${token}` };
}

export default function SeatsPage({ params }: { params: { tripId: string } }) {
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [myReservedId, setMyReservedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const socketRef = useRef<Socket | null>(null);

  // Warn user if they try to leave with an active reservation
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (myReservedId) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [myReservedId]);

  useEffect(() => {
    const headers = authHeaders();

    // Fetch trip info
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/trips/${params.tripId}`, { headers })
      .then((r) => {
        if (r.status === 401) { document.cookie = 'token=; path=/; max-age=0'; window.location.href = '/login'; }
        return r.json();
      })
      .then((data) => { if (data?.tripId) setTrip(data); });

    // Fetch seats
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/tickets/trip/${params.tripId}`, { headers })
      .then((r) => {
        if (r.status === 401) { document.cookie = 'token=; path=/; max-age=0'; window.location.href = '/login'; }
        return r.json();
      })
      .then((data) => { if (Array.isArray(data)) setTickets(data); });

    // WebSocket for real-time seat updates
    const socket = io(process.env.NEXT_PUBLIC_API_URL!);
    socketRef.current = socket;

    socket.on(`seats-${params.tripId}`, (data: { ticketId: string; status: string }) => {
      setTickets((prev) =>
        prev.map((t) => t.ticketId === data.ticketId ? { ...t, status: data.status as any } : t)
      );
    });

    return () => { socket.disconnect(); };
  }, [params.tripId]);

  const handleClick = (t: Ticket) => {
    if (t.status === 'available') { setSelected(t); setMessage(''); }
    else if (t.ticketId === myReservedId) { setSelected(t); setMessage(''); }
  };

  const handleReserve = async () => {
    if (!selected) return;
    setLoading(true);
    setMessage('');
    try {
      if (myReservedId) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/tickets/cancel/${myReservedId}`, {
          method: 'DELETE',
          headers: authHeaders(),
        });
        setTickets((prev) =>
          prev.map((t) => t.ticketId === myReservedId ? { ...t, status: 'available' } : t)
        );
        setMyReservedId(null);
      }
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tickets/reserve/${selected.ticketId}`,
        { method: 'POST', headers: authHeaders() }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMyReservedId(selected.ticketId);
      setSelected({ ...selected, status: 'reserved' });
      setMessage('✅ Asiento reservado. Tienes 1 minuto para confirmar la compra.');
    } catch (err: any) {
      setMessage(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tickets/purchase/${selected.ticketId}`,
        { method: 'POST', headers: authHeaders() }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setMyReservedId(null);
      setMessage('🎉 ¡Boleto comprado! Redirigiendo...');
      setTimeout(() => router.push('/dashboard/my-tickets'), 1500);
    } catch (err: any) {
      setMessage(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/tickets/cancel/${selected.ticketId}`,
        { method: 'DELETE', headers: authHeaders() }
      );
      if (!res.ok) throw new Error((await res.json()).message);
      setMyReservedId(null);
      setSelected(null);
      setMessage('🔓 Reservación cancelada.');
    } catch (err: any) {
      setMessage(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const seatStyle = (t: Ticket): string => {
    if (t.status === 'purchased') return 'bg-gray-300 cursor-not-allowed text-gray-400';
    if (t.status === 'reserved' && t.ticketId === myReservedId)
      return 'bg-yellow-400 cursor-pointer ring-2 ring-yellow-600 font-bold';
    if (t.status === 'reserved') return 'bg-yellow-200 cursor-not-allowed text-gray-400';
    if (selected?.ticketId === t.ticketId) return 'bg-red-600 text-white cursor-pointer';
    return 'bg-green-100 hover:bg-green-300 cursor-pointer';
  };

  return (
    <div>
      {/* Trip info card */}
      {trip && (
        <Card className="mb-6 border-l-4 border-red-600">
          <CardBody className="py-4 px-6">
            <div className="flex justify-between items-center flex-wrap gap-3">
              <div>
                <h1 className="text-xl font-bold text-gray-800">{trip.route?.routeName}</h1>
                <p className="text-gray-500 text-sm mt-1">
                  {trip.route?.origin} → {trip.route?.destination}
                </p>
                <p className="text-gray-400 text-xs mt-1">
                  📅 {trip.departureDate} &nbsp;·&nbsp; ⏰ {trip.departureTime}
                </p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-red-600">${trip.price} <span className="text-sm font-normal text-gray-400">MXN</span></p>
                <Chip color="success" variant="flat" size="sm" className="mt-1">Por asiento</Chip>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      <h2 className="text-lg font-semibold text-gray-700 mb-3">Selecciona tu asiento</h2>

      {/* Legend */}
      <div className="flex gap-4 text-xs mb-6 flex-wrap">
        <span className="flex items-center gap-1"><span className="w-4 h-4 bg-green-100 border rounded inline-block" />Disponible</span>
        <span className="flex items-center gap-1"><span className="w-4 h-4 bg-yellow-400 rounded inline-block" />Tu reserva</span>
        <span className="flex items-center gap-1"><span className="w-4 h-4 bg-yellow-200 rounded inline-block" />Reservado</span>
        <span className="flex items-center gap-1"><span className="w-4 h-4 bg-gray-300 rounded inline-block" />Ocupado</span>
        <span className="flex items-center gap-1"><span className="w-4 h-4 bg-red-600 rounded inline-block" />Seleccionado</span>
      </div>

      {/* Seat grid */}
      <div className="grid grid-cols-4 gap-2 max-w-xs mb-6">
        {tickets.sort((a, b) => a.seatNumber - b.seatNumber).map((t) => (
          <button
            key={t.ticketId}
            disabled={t.status === 'purchased' || (t.status === 'reserved' && t.ticketId !== myReservedId)}
            onClick={() => handleClick(t)}
            className={`p-2 rounded text-sm border transition ${seatStyle(t)}`}
          >
            {t.seatNumber}
          </button>
        ))}
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 flex-wrap">
        {selected?.status === 'available' && (
          <Button color="danger" onClick={handleReserve} isLoading={loading}>
            Reservar asiento {selected.seatNumber}
          </Button>
        )}
        {selected?.ticketId === myReservedId && selected?.status === 'reserved' && (
          <>
            <Button color="success" onClick={handlePurchase} isLoading={loading}>
              ✓ Comprar asiento {selected.seatNumber}
            </Button>
            <Button color="default" variant="flat" onClick={handleCancel} isLoading={loading}>
              Cancelar reserva
            </Button>
          </>
        )}
      </div>

      {message && <p className="mt-4 text-sm font-medium">{message}</p>}
    </div>
  );
}
