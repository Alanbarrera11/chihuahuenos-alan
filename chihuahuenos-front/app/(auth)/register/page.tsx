'use client';
import { useState } from 'react';
import { Input, Button } from '@nextui-org/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { setError('Las contraseñas no coinciden'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userEmail: email, userPassword: password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Error al registrarse');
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
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Crear cuenta</h2>
      <form onSubmit={handleRegister} className="flex flex-col gap-4">
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} isRequired size="sm" />
        <Input label="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)} isRequired size="sm" />
        <Input label="Confirmar contraseña" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} isRequired size="sm" />
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <Button type="submit" color="danger" isLoading={loading} fullWidth>Crear cuenta</Button>
      </form>
      <p className="text-center text-sm mt-4 text-gray-500">
        ¿Ya tienes cuenta?{' '}
        <Link href="/login" className="text-red-600 font-medium">Iniciar sesión</Link>
      </p>
    </div>
  );
}