'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useIdioma } from '../componentes/provedor-idioma';

export default function SairBotao() {
  const { t } = useIdioma();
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
      className="rounded-full border border-default bg-surface px-4 py-2 text-sm font-semibold text-primary transition hover:bg-surface-muted disabled:cursor-wait disabled:opacity-60"
      disabled={saindo}
      onClick={sair}
      type="button"
    >
      {saindo ? t('Saindo…') : t('Sair')}
    </button>
  );
}
