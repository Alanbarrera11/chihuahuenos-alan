'use client';
import { useState, useEffect, useRef } from 'react';
import { Button, Card, CardBody, CardHeader, Divider, Chip } from '@nextui-org/react';
import { BiUpload, BiFile, BiCheckCircle } from 'react-icons/bi';

function getToken() {
  const match = document.cookie.match(/(?:^|;\s*)token=([^;]*)/);
  return match ? match[1] : '';
}

export default function DocumentsPage() {
  const [currentDoc, setCurrentDoc] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [fetchingProfile, setFetchingProfile] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) { window.location.href = '/login'; return; }

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (r.status === 401) { document.cookie = 'token=; path=/; max-age=0'; window.location.href = '/login'; }
        return r.json();
      })
      .then((data) => {
        if (data?.idDocumentUrl) setCurrentDoc(data.idDocumentUrl);
      })
      .finally(() => setFetchingProfile(false));
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setMessage('');
    if (f.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setMessage('');
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/upload-id`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setCurrentDoc(data.idDocumentUrl);
      setFile(null);
      setPreview(null);
      if (inputRef.current) inputRef.current.value = '';
      setMessage('✅ Documento subido correctamente');
    } catch (err: any) {
      setMessage(`❌ ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Verificación de identidad</h1>
      <p className="text-gray-500 mb-6">Sube una fotografía o PDF de tu identificación oficial</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl">
        {/* Upload card */}
        <Card>
          <CardHeader className="pb-0 pt-4 px-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BiUpload className="text-red-600" /> Subir documento
            </h2>
          </CardHeader>
          <Divider className="mt-3" />
          <CardBody className="px-6 pb-6 flex flex-col gap-4">
            <p className="text-xs text-gray-500">Formatos aceptados: JPG, PNG, PDF · Máx. 5 MB</p>

            <div
              className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center cursor-pointer hover:border-red-400 hover:bg-red-50 transition"
              onClick={() => inputRef.current?.click()}
            >
              {preview ? (
                <img src={preview} alt="Preview" className="max-h-40 mx-auto rounded-lg object-contain" />
              ) : (
                <>
                  <BiFile size={40} className="text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">
                    {file ? file.name : 'Haz clic para seleccionar un archivo'}
                  </p>
                </>
              )}
            </div>

            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.pdf"
              className="hidden"
              onChange={handleFileChange}
            />

            <Button
              color="danger"
              isLoading={loading}
              isDisabled={!file}
              onClick={handleUpload}
              startContent={<BiUpload />}
            >
              Subir documento
            </Button>

            {message && <p className="text-sm font-medium">{message}</p>}
          </CardBody>
        </Card>

        {/* Current document card */}
        <Card>
          <CardHeader className="pb-0 pt-4 px-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <BiCheckCircle className="text-green-600" /> Documento actual
            </h2>
          </CardHeader>
          <Divider className="mt-3" />
          <CardBody className="px-6 pb-6">
            {fetchingProfile ? (
              <p className="text-sm text-gray-400">Cargando...</p>
            ) : currentDoc ? (
              <div className="flex flex-col gap-3">
                <Chip color="success" variant="flat" startContent={<BiCheckCircle />}>
                  Verificado
                </Chip>
                {currentDoc.match(/\.(jpg|jpeg|png)$/i) ? (
                  <img
                    src={`${process.env.NEXT_PUBLIC_API_URL}${currentDoc}`}
                    alt="Documento de identidad"
                    className="rounded-xl border max-h-52 object-contain"
                  />
                ) : (
                  <a
                    href={`${process.env.NEXT_PUBLIC_API_URL}${currentDoc}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-sm text-red-600 hover:underline"
                  >
                    <BiFile size={20} /> Ver documento PDF
                  </a>
                )}
                <p className="text-xs text-gray-400">Puedes subir uno nuevo para reemplazarlo</p>
              </div>
            ) : (
              <div className="text-center py-6">
                <BiFile size={40} className="text-gray-200 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No has subido ningún documento aún</p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
