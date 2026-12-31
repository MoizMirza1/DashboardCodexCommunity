'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

function SsoReceiver() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const code = hashParams.get('code') || searchParams.get('code');
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }
    if (!code) {
      router.replace('/login');
      return;
    }

    apiRequest<{ token: string }>('/auth/sso-exchange', {
      method: 'POST',
      body: JSON.stringify({ code }),
    })
      .then(async ({ token }) => {
        localStorage.setItem('codex_token', token);
        await refreshUser();
        router.replace('/');
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to complete sign in');
      });
  }, [searchParams, router, refreshUser]);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col items-center justify-center p-6 text-center space-y-3">
      {error ? (
        <>
          <p className="text-sm text-red-500 font-medium">{error}</p>
          <button
            onClick={() => router.replace('/login')}
            className="px-4 py-2 rounded-xl bg-[#1677FF] text-[#FEFEFE] text-xs font-semibold"
          >
            Go to Sign In
          </button>
        </>
      ) : (
        <p className="text-sm text-[var(--text-muted)]">Signing you into Codex Community...</p>
      )}
    </div>
  );
}

export default function SsoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center text-sm text-[var(--text-muted)]">
          Signing you in...
        </div>
      }
    >
      <SsoReceiver />
    </Suspense>
  );
}
