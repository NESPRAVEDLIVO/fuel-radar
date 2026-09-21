
'use client';

import React from 'react';
import { AlertTriangle, ShieldAlert, CheckCircle2, ExternalLink } from 'lucide-react';

export const CrisisHeader: React.FC = () => {
  return (
    <header className="w-full bg-[#121316] border-b border-[#27272a] px-4 py-4 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Логотип и концепт проекта */}
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
              FuelRadar
            </h1>
            <span className="text-xs bg-[#27272a] text-zinc-300 px-2 py-0.5 rounded border border-zinc-700">
              Мониторинг АЗС
            </span>
          </div>
          <p className="text-xs md:text-sm text-zinc-400 mt-1">
            Топливный статус РФ и 100% подтвержденное наличие бензина на колонках
          </p>
        </div>

        {/* Счетчики кризиса по регионам */}
        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          {/* 36 полных ограничений */}
          <div className="flex items-center gap-1.5 bg-red-950/40 border border-red-800/60 px-3 py-1.5 rounded-lg text-xs font-medium text-red-300">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            <span>36 полные</span>
          </div>

          {/* 40 частичных ограничений */}
          <div className="flex items-center gap-1.5 bg-amber-950/40 border border-amber-800/60 px-3 py-1.5 rounded-lg text-xs font-medium text-amber-300">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>40 частичные</span>
          </div>

          {/* Свободная реализация */}
          <div className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Свободный отпуск</span>
          </div>
        </div>

        {/* Ссылка на источник данных */}
        <div className="text-left md:text-right border-t md:border-t-0 border-[#27272a] pt-2 md:pt-0">
          <div className="text-xs text-zinc-400">
            Цены — индексы ОМТ · 21.09.2026
          </div>
          <a
            href="https://benzup.ru/index-region"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 transition-colors mt-0.5"
          >
            <span>Источник данных: benzup.ru</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </header>
  );
};