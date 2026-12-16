'use client';

import React from 'react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { getGeneralWhatsAppUrl } from '@/lib/whatsapp';

export function WhatsAppFloatingButton() {
  const url = getGeneralWhatsAppUrl('floating');

  return (
    <aside aria-label="Atendimento via WhatsApp" className="fixed bottom-5 right-5 z-40 group">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Abrir conversa no WhatsApp com a Lopes e Lopes"
        title="Falar no WhatsApp"
        className="flex items-center justify-center bg-lopes-whatsapp hover:bg-lopes-whatsapp-hover text-white w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform group-hover:scale-105"
      >
        <WhatsAppIcon className="w-7 h-7 fill-white shrink-0" />
      </a>
    </aside>
  );
}
