export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-red-50 flex items-center justify-center">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-red-700">🚌 Chihuahueños</h1>
          <p className="text-gray-500 text-sm mt-1">Sistema de boletos</p>
        </div>
        {children}
      </div>
    </div>
  );
}