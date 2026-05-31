'use client';
import { useState } from 'react';
import { Input, Button } from '@nextui-org/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail: email, userPassword: password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al iniciar sesión');
      document.cookie = `token=${data.token}; path=/; max-age=${60 * 60 * 8}`;
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Iniciar sesión</h2>
      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} isRequired size="sm" />
        <Input label="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} isRequired size="sm" />
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <Button type="submit" color="danger" isLoading={loading} fullWidth>Iniciar sesión</Button>
      </form>
      <p className="text-center text-sm mt-4 text-gray-500">
        ¿No tienes cuenta?{' '}
        <Link href="/register" className="text-red-600 font-medium">Regístrate</Link>
      </p>
    </div>
  );
}