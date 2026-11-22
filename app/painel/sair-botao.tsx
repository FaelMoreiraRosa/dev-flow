'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SairBotao() {
  const router = useRouter();
  const [saindo, setSaindo] = useState(false);

  async function sair() {
    setSaindo(true);
    try {
      await fetch('/api/logout', { method: 'POST' });
    } finally {
      // Mesmo se a rede falhar, voltamos ao login: a página protegida confere o cookie de novo.
      router.replace('/login');
      router.refresh();
    }
  }

  return (
    <button
      className="rounded-full border border-[#dce4d6] bg-white px-4 py-2 text-sm font-semibold text-[#17231e] transition hover:bg-[#eef3e8] disabled:cursor-wait disabled:opacity-60"
      disabled={saindo}
      onClick={sair}
      type="button"
    >
      {saindo ? 'Saindo…' : 'Sair'}
    </button>
  );
}
