import { cookies } from 'next/headers';
import { Chip } from '@nextui-org/react';

function parseJwt(token: string) {
  try { return JSON.parse(atob(token.split('.')[1])); }
  catch { return null; }
}

export function Header() {
  const token = cookies().get('token')?.value;
  const user = token ? parseJwt(token) : null;

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between">
      <p className="text-gray-400 text-sm">Sistema de compra de boletos</p>
      {user && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">{user.userEmail}</span>
          <Chip color="danger" size="sm" variant="flat">
            {user.userRoles?.[0]}
          </Chip>
        </div>
      )}
    </header>
  );
}