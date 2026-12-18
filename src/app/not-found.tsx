import React from 'react';
import Link from 'next/link';
import { Home, Search, MapPin } from 'lucide-react';
import { WhatsAppIcon } from '@/components/WhatsAppIcon';
import { DEPARTMENTS } from '@/lib/departments';
import { getGeneralWhatsAppUrl } from '@/lib/whatsapp';
import { SERVICE_AREA_TEXT } from '@/lib/store-config';

export default function NotFound() {
  const whatsappUrl = getGeneralWhatsAppUrl('header');

  return (
    <section className="max-w-4xl mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-10 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lopes-orange/10 text-lopes-orange text-xs font-bold uppercase tracking-wider">
          Erro 404 • Página não encontrada
        </div>

        <div className="space-y-2 max-w-xl mx-auto">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display tracking-tight">
            Ops! Não encontramos este endereço
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Esse link pode ser de uma página antiga que mudou no nosso novo site ou o produto foi movido. Você pode buscar o material no topo ou continuar pelos atalhos abaixo.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/produtos"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-lopes-blue hover:bg-lopes-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-xs"
          >
            <Search className="w-4 h-4" />
            <span>Explorar Catálogo</span>
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-wa-origin="not_found_404"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-lopes-whatsapp hover:bg-lopes-whatsapp-hover text-white text-sm font-semibold rounded-xl transition-colors shadow-xs"
          >
            <WhatsAppIcon className="w-4 h-4 fill-white" />
            <span>Pedir ajuda no WhatsApp</span>
          </a>

          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-300 text-sm font-semibold rounded-xl transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Voltar ao Início</span>
          </Link>
        </div>

        <div className="pt-6 border-t border-slate-100 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Ou navegue por departamento
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {DEPARTMENTS.map((dept) => (
              <Link
                key={dept.id}
                href={`/produtos?depto=${dept.id}`}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-50 hover:bg-lopes-blue-50 text-slate-700 hover:text-lopes-blue border border-slate-200 hover:border-lopes-blue-200 transition-colors"
              >
                {dept.name}
              </Link>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-500 flex items-center justify-center gap-1.5 pt-2">
          <MapPin className="w-3.5 h-3.5 text-lopes-orange shrink-0" />
          <span>Retirada na loja ou entrega em {SERVICE_AREA_TEXT}.</span>
        </p>
      </div>
    </section>
  );
}
