'use client';

import { useEffect, useState } from 'react';

export const SecurityOverlay = () => {
  const [isSecure, setIsSecure] = useState(false);
  const [isLocal, setIsLocal] = useState(false);

  useEffect(() => {
    setIsSecure(window.location.protocol === 'https:');
    setIsLocal(window.location.hostname === 'localhost');
  }, []);

  if (isSecure || isLocal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
      <div className="bg-white p-6 rounded-xl max-w-md text-center">
        <h2 className="text-xl font-bold mb-3 text-rose-600">Security Alert</h2>
        <p className="mb-4">
          Payment processing requires a secure connection. Your current connection 
          is not protected.
        </p>
        <p className="mb-4 font-medium">
          Please ensure you are using HTTPS:// in your address bar.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-rose-600 text-white rounded-lg"
        >
          Reload Securely
        </button>
      </div>
    </div>
  );
};
export default function AutoStubComponent() { return null; }
