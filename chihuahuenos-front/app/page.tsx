import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-red-700 flex flex-col items-center justify-center">
      <div className="text-center text-white px-4">
        <h1 className="text-5xl font-bold mb-3">🚌 Chihuahueños</h1>
        <p className="text-xl mb-2">Viajes entre estados</p>
        <p className="text-red-200 text-sm mb-10">
          Oaxaca · Puebla · Chihuahua · Nuevo León · CDMX · Baja California
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/login" className="bg-white text-red-700 px-8 py-3 rounded-lg font-semibold hover:bg-red-50 transition">
            Iniciar sesión
          </Link>
          <Link href="/register" className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-600 transition">
            Registrarse
          </Link>
        </div>
      </div>
    </main>
  );
}