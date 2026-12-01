import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, ArrowLeft, Sparkles, Trophy, Play, CalendarClock, Star } from 'lucide-react';
import { sounds } from '../sound';
import { FINAL_PODIUM_RANKING } from '../competition/competitionEngine';

interface ChampionScreenProps {
  championName: string;
  championTitle?: string;
  onPlayForFun?: (mode: '5' | '25') => void;
  onExit?: () => void;
  exitLabel?: string;
}

const CONFETTI_PIECES = Array.from({ length: 40 }).map((_, i) => ({
  id: i,
  left: `${(i * 23 + 3) % 96}%`,
  top: `${(i * 19 + 4) % 86}%`,
  color: ['#facc15', '#34d399', '#38bdf8', '#fb7185', '#ffffff', '#f472b6'][i % 6],
  delay: `${(i % 8) * 180}ms`,
  duration: `${2.2 + (i % 5) * 0.4}s`,
  size: i % 3 === 0 ? 'w-3 h-3' : i % 2 === 0 ? 'w-2 h-2' : 'w-2.5 h-1.5',
}));

const FLOATING_SPARKS = [
  { id: 1, left: '8%', top: '18%', char: '✨', delay: '0ms' },
  { id: 2, left: '88%', top: '20%', char: '⭐', delay: '350ms' },
  { id: 3, left: '14%', top: '62%', char: '💛', delay: '600ms' },
  { id: 4, left: '84%', top: '60%', char: '🎉', delay: '220ms' },
  { id: 5, left: '24%', top: '26%', char: '⭐', delay: '800ms' },
  { id: 6, left: '74%', top: '28%', char: '✨', delay: '500ms' },
];

export const ChampionScreen: React.FC<ChampionScreenProps> = ({
  championName,
  championTitle = 'GRANDE CAMPEÃ DA COPA DO SGQ ACIM 2026',
  onPlayForFun,
  onExit,
  exitLabel = 'Voltar',
}) => {
  const [isMuted, setIsMuted] = useState(sounds.isMuted);
  const [fanfarePlayed, setFanfarePlayed] = useState(false);

  useEffect(() => {
    sounds.playChampionFanfare();
    setFanfarePlayed(true);
  }, []);

  const handleReplayFanfare = () => {
    if (sounds.isMuted) {
      sounds.toggleMute();
      setIsMuted(false);
    }
    sounds.playChampionFanfare();
    setFanfarePlayed(true);
  };

  const handleToggleMute = () => {
    const nextMuted = sounds.toggleMute();
    setIsMuted(nextMuted);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in zoom-in-95 duration-500">
      {/* CARTÃO PRINCIPAL DA GRANDE CAMPEÃ */}
      <div className="relative overflow-hidden rounded-3xl border-4 border-amber-400 bg-slate-950 shadow-[0_0_70px_rgba(250,204,21,0.3)]">
        {/* Chuva Contínua de Confetes e Brilhos Fofos */}
        <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden motion-reduce:hidden">
          {CONFETTI_PIECES.map((c) => (
            <div
              key={c.id}
              className={`absolute ${c.size} rounded-xs animate-confetti-drift opacity-85`}
              style={{
                left: c.left,
                top: c.top,
                backgroundColor: c.color,
                animationDelay: c.delay,
                animationDuration: c.duration,
              }}
            />
          ))}
        </div>

        {/* Palco Iluminado da Campeã */}
        <div className="relative bg-gradient-to-b from-indigo-950 via-slate-900 to-emerald-950 px-5 sm:px-8 pt-7 pb-5 text-center border-b-4 border-amber-400/40 overflow-hidden">
          {/* Brilhos Flutuantes ao Redor */}
          <div className="absolute inset-0 pointer-events-none z-20 motion-reduce:hidden">
            {FLOATING_SPARKS.map((sp) => (
              <span
                key={sp.id}
                className="absolute text-lg sm:text-2xl animate-twinkle-star select-none"
                style={{ left: sp.left, top: sp.top, animationDelay: sp.delay }}
              >
                {sp.char}
              </span>
            ))}
          </div>

          {/* Cabeçalho do Palco */}
          <div className="relative z-30 flex justify-between items-center max-w-2xl mx-auto mb-3 opacity-95">
            <Sparkles className="w-6 h-6 text-amber-300 animate-pulse motion-reduce:animate-none" />
            <span className="font-['Press_Start_2P'] text-[8px] sm:text-[11px] text-emerald-300 tracking-widest">
              ESTÁDIO ACIM · GRANDE CAMPEÃ 2026
            </span>
            <Sparkles className="w-6 h-6 text-amber-300 animate-pulse motion-reduce:animate-none" />
          </div>

          {/* Cena Pixel Art Animada e Fofinha: Mascotinha Bolinha + Coroa + Troféu Dourado + Estrelinha */}
          <div className="relative z-30 flex items-end justify-center gap-4 sm:gap-8 my-3">
            {/* Bolinha Sorridente Torcendo (Esquerda) */}
            <div
              className="hidden sm:flex flex-col items-center animate-bounce-subtle motion-reduce:animate-none"
              style={{ animationDelay: '150ms' }}
            >
              <svg
                width="64"
                height="64"
                viewBox="0 0 16 16"
                className="drop-shadow-[0_6px_12px_rgba(16,185,129,0.45)]"
                style={{ imageRendering: 'pixelated' }}
                aria-hidden="true"
              >
                {/* Bolinha fofa */}
                <rect x="4" y="2" width="8" height="12" fill="#ffffff" />
                <rect x="3" y="4" width="10" height="8" fill="#ffffff" />
                <rect x="2" y="5" width="12" height="6" fill="#f8fafc" />
                {/* Gomos */}
                <rect x="6" y="2" width="4" height="2" fill="#1e293b" />
                <rect x="3" y="5" width="2" height="2" fill="#1e293b" />
                <rect x="11" y="5" width="2" height="2" fill="#1e293b" />
                {/* Olhinhos brilhantes e bochechas rosadas */}
                <rect x="5" y="7" width="2" height="2" fill="#0f172a" />
                <rect x="9" y="7" width="2" height="2" fill="#0f172a" />
                <rect x="5" y="7" width="1" height="1" fill="#ffffff" />
                <rect x="9" y="7" width="1" height="1" fill="#ffffff" />
                <rect x="4" y="9" width="2" height="1" fill="#fb7185" />
                <rect x="10" y="9" width="2" height="1" fill="#fb7185" />
                {/* Sorriso feliz */}
                <rect x="7" y="10" width="2" height="1" fill="#0f172a" />
              </svg>
            </div>

            {/* Centro: Coroa Flutuante + Troféu Dourado Pixel Art */}
            <div className="relative inline-flex flex-col items-center">
              <div className="absolute inset-0 rounded-full bg-amber-400/25 blur-2xl animate-pulse motion-reduce:animate-none" />

              {/* Coroa Dourada Flutuando com Carinho */}
              <svg
                width="64"
                height="36"
                viewBox="0 0 16 9"
                className="relative -mb-2 z-10 animate-float-bob motion-reduce:animate-none drop-shadow-[0_0_12px_rgba(250,204,21,0.9)]"
                style={{ imageRendering: 'pixelated' }}
                aria-hidden="true"
              >
                <rect x="1" y="2" width="2" height="2" fill="#fef08a" />
                <rect x="7" y="1" width="2" height="2" fill="#fef08a" />
                <rect x="13" y="2" width="2" height="2" fill="#fef08a" />
                <rect x="2" y="4" width="12" height="3" fill="#facc15" />
                <rect x="1" y="3" width="2" height="4" fill="#eab308" />
                <rect x="7" y="2" width="2" height="5" fill="#facc15" />
                <rect x="13" y="3" width="2" height="4" fill="#eab308" />
                <rect x="2" y="7" width="12" height="2" fill="#d97706" />
                {/* Joias da coroa */}
                <rect x="4" y="5" width="1" height="1" fill="#fb7185" />
                <rect x="7" y="5" width="2" height="1" fill="#38bdf8" />
                <rect x="11" y="5" width="1" height="1" fill="#fb7185" />
              </svg>

              {/* Troféu Pixel Art */}
              <svg
                width="132"
                height="132"
                viewBox="0 0 24 24"
                className="relative drop-shadow-[0_0_24px_rgba(250,204,21,0.75)] animate-bounce-subtle motion-reduce:animate-none"
                style={{ imageRendering: 'pixelated' }}
                aria-label="Troféu Pixel Art Dourado da Campeã"
              >
                {/* Alças */}
                <rect x="3" y="5" width="3" height="2" fill="#f59e0b" />
                <rect x="2" y="7" width="2" height="4" fill="#f59e0b" />
                <rect x="4" y="11" width="2" height="1" fill="#d97706" />
                <rect x="18" y="5" width="3" height="2" fill="#f59e0b" />
                <rect x="20" y="7" width="2" height="4" fill="#f59e0b" />
                <rect x="18" y="11" width="2" height="1" fill="#d97706" />

                {/* Corpo da Taça */}
                <rect x="6" y="4" width="12" height="2" fill="#fef08a" />
                <rect x="6" y="6" width="12" height="6" fill="#facc15" />
                <rect x="7" y="12" width="10" height="2" fill="#eab308" />
                <rect x="9" y="14" width="6" height="2" fill="#d97706" />

                {/* Brilho + Carinha Fofa na Taça */}
                <rect x="8" y="6" width="2" height="3" fill="#fef9c3" />
                <rect x="9" y="8" width="1" height="1" fill="#78350f" />
                <rect x="14" y="8" width="1" height="1" fill="#78350f" />
                <rect x="8" y="9" width="1" height="1" fill="#fb7185" />
                <rect x="15" y="9" width="1" height="1" fill="#fb7185" />
                <rect x="11" y="10" width="2" height="1" fill="#78350f" />

                {/* Haste e Base */}
                <rect x="10" y="16" width="4" height="3" fill="#eab308" />
                <rect x="7" y="19" width="10" height="2" fill="#b45309" />
                <rect x="6" y="21" width="12" height="2" fill="#78350f" />
              </svg>
            </div>

            {/* Estrelinha Alegre Torcendo (Direita) */}
            <div
              className="hidden sm:flex flex-col items-center animate-bounce-subtle motion-reduce:animate-none"
              style={{ animationDelay: '320ms' }}
            >
              <svg
                width="64"
                height="64"
                viewBox="0 0 16 16"
                className="drop-shadow-[0_6px_12px_rgba(250,204,21,0.45)]"
                style={{ imageRendering: 'pixelated' }}
                aria-hidden="true"
              >
                <rect x="7" y="1" width="2" height="3" fill="#fde047" />
                <rect x="5" y="4" width="6" height="2" fill="#facc15" />
                <rect x="2" y="6" width="12" height="3" fill="#facc15" />
                <rect x="4" y="9" width="8" height="2" fill="#eab308" />
                <rect x="3" y="11" width="3" height="3" fill="#eab308" />
                <rect x="10" y="11" width="3" height="3" fill="#eab308" />
                {/* Olhinhos e bochechas */}
                <rect x="5" y="7" width="1" height="2" fill="#422006" />
                <rect x="10" y="7" width="1" height="2" fill="#422006" />
                <rect x="4" y="8" width="1" height="1" fill="#fb7185" />
                <rect x="11" y="8" width="1" height="1" fill="#fb7185" />
                <rect x="7" y="9" width="2" height="1" fill="#422006" />
              </svg>
            </div>
          </div>

          {/* Torcida Retrô Vibrando em Festa */}
          <div className="relative z-30 max-w-xl mx-auto flex justify-around items-end h-7 overflow-hidden opacity-95 mt-2">
            {Array.from({ length: 26 }).map((_, i) => (
              <div
                key={i}
                className="w-2.5 h-4 rounded-t-sm animate-bounce motion-reduce:animate-none"
                style={{
                  backgroundColor: ['#facc15', '#34d399', '#38bdf8', '#f472b6', '#ffffff'][i % 5],
                  animationDelay: `${(i % 6) * 90}ms`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Faixa Oficial da Campeã + Botão do Modo Diversão */}
        <div className="relative z-30 p-6 sm:p-9 text-center space-y-5 bg-slate-900/95">
          <div className="inline-block px-5 py-2 rounded-xl bg-amber-400 text-slate-950 font-['Press_Start_2P'] text-[10px] sm:text-xs tracking-wider shadow-lg">
            {championTitle}
          </div>

          <div className="flex items-center justify-center gap-3">
            <span className="text-2xl sm:text-3xl animate-float-bob motion-reduce:animate-none" aria-hidden="true">
              👑
            </span>
            <h1 className="font-['Press_Start_2P'] text-2xl sm:text-4xl text-white tracking-wide leading-relaxed drop-shadow-[0_4px_14px_rgba(250,204,21,0.5)] text-balance">
              {championName}
            </h1>
            <span
              className="text-2xl sm:text-3xl animate-float-bob motion-reduce:animate-none"
              style={{ animationDelay: '300ms' }}
              aria-hidden="true"
            >
              🏆
            </span>
          </div>

          <p className="text-sm sm:text-base text-emerald-300 max-w-xl mx-auto leading-relaxed font-semibold">
            Parabéns, {championName}! Brilhou em todas as cobranças de pênalti, superou os desafios do SGQ e levantou a taça da Copa do SGQ ACIM 2026!
          </p>

          {/* Controles de Fanfarra */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleReplayFanfare}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-['Press_Start_2P'] text-[9px] sm:text-[11px] rounded-xl font-bold shadow-lg transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              <span>{fanfarePlayed ? 'TOCAR FANFARRA DE NOVO' : 'TOCAR FANFARRA 8-BIT'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              <span>{isMuted ? 'Ativar Som' : 'Mudo'}</span>
            </button>

            {onExit && (
              <button
                type="button"
                onClick={() => {
                  sounds.playBlip();
                  onExit();
                }}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{exitLabel}</span>
              </button>
            )}
          </div>

          {/* SEÇÃO MODO DIVERSÃO (4 CANTOS SEM LOGIN E ILIMITADO) */}
          {onPlayForFun && (
            <div className="mt-5 pt-6 border-t border-slate-800 max-w-2xl mx-auto space-y-3.5">
              <div className="space-y-1">
                <h2 className="font-['Press_Start_2P'] text-xs sm:text-sm text-emerald-300 tracking-wide">
                  ⚽ JOGAR POR DIVERSÃO
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Quer bater uns pênaltis? Jogue as perguntas fechadas de 4 cantos sem login, quantas vezes quiser por dia!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playWhistle();
                    onPlayForFun('5');
                  }}
                  className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-['Press_Start_2P'] text-[10px] sm:text-xs rounded-xl font-bold shadow-[0_0_24px_rgba(16,185,129,0.35)] transition-all hover:scale-[1.02] cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>JOGAR 5 PÊNALTIS (4 CANTOS)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playWhistle();
                    onPlayForFun('25');
                  }}
                  className="w-full sm:w-auto px-5 py-3.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold text-xs sm:text-sm rounded-xl border border-amber-400/40 transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>🏟️ Desafio Completo (25 Perguntas)</span>
                </button>
              </div>
            </div>
          )}

          {/* AVISO DE ENCERRAMENTO 2026 & PRÓXIMA GAMIFICAÇÃO 2027 */}
          <div className="max-w-2xl mx-auto rounded-2xl bg-slate-950/75 border border-slate-800 px-4 py-3.5 flex items-start sm:items-center gap-3 text-left">
            <CalendarClock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              <strong className="text-white">Gamificação 2026 encerrada:</strong> não é mais possível competir pela taça deste ano. No futuro, iremos decidir juntos o novo tema da próxima gamificação de <strong className="text-amber-300">2027</strong>!
            </p>
          </div>
        </div>
      </div>

      {/* RANKING FINAL OFICIAL NO FUNDO DA PÁGINA */}
      <section
        aria-label="Ranking Final da Copa do SGQ 2026"
        className="rounded-3xl border-2 border-slate-800 bg-slate-900/90 p-5 sm:p-7 shadow-xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="font-['Press_Start_2P'] text-xs sm:text-sm text-amber-300 tracking-wide">
              RANKING FINAL · COPA DO SGQ 2026
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">Classificação Oficial ACIM</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {FINAL_PODIUM_RANKING.map((entry) => {
            const isChampion = entry.position === 1;
            const isSecond = entry.position === 2;
            const isThird = entry.position === 3;

            return (
              <div
                key={entry.name}
                className={`rounded-2xl p-4 border transition-colors flex items-center gap-3 ${
                  isChampion
                    ? 'bg-gradient-to-br from-amber-500/20 via-amber-400/10 to-slate-950 border-amber-400/70 shadow-[0_0_24px_rgba(250,204,21,0.18)]'
                    : isSecond
                    ? 'bg-slate-950/80 border-slate-600/80'
                    : isThird
                    ? 'bg-slate-950/80 border-amber-700/60'
                    : 'bg-slate-950/70 border-slate-800'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center font-['Press_Start_2P'] text-xs shrink-0 ${
                    isChampion
                      ? 'bg-amber-400 text-slate-950'
                      : isSecond
                      ? 'bg-slate-300 text-slate-950'
                      : isThird
                      ? 'bg-amber-700 text-amber-100'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {entry.rank}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-bold text-base truncate ${
                        isChampion ? 'text-amber-300' : 'text-white'
                      }`}
                    >
                      {entry.name}
                    </span>
                    {isChampion && (
                      <Star className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    {isChampion ? '👑 Grande Campeã' : entry.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
