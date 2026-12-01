import React, { useState, useEffect, useRef } from 'react';
import {
  Question,
  GameTheme,
  PlayerInfo,
  GameAnswerRecord,
  Corner,
  GamePhase,
  TestModeConfig,
  GoldenKickAnswer,
  GoldenKickScenario,
} from '../types';
import { storageService } from '../services/storageService';
import { sheetsSyncService } from '../services/sheetsSyncService';
import { StadiumField } from '../components/StadiumField';
import { ScoreBoard } from '../components/ScoreBoard';
import { StartScreen } from '../components/StartScreen';
import { EndScreen } from '../components/EndScreen';
import { EliminatedScreen } from '../components/EliminatedScreen';
import { TimerWarningModal } from '../components/TimerWarningModal';
import { VarReviewModal } from '../components/VarReviewModal';
import { GoldenKickArena } from '../components/GoldenKickArena';
import { ChampionScreen } from '../components/ChampionScreen';
import { PostCompetitionMysteryScreen } from '../components/PostCompetitionMysteryScreen';
import { sounds } from '../sound';
import { Volume2, VolumeX, ShieldAlert, ArrowLeft, FlaskConical, RefreshCw } from 'lucide-react';

import {
  getSaoPauloDateString,
  getQuestionsForDate,
  isTimedKnockoutDay,
  isVarReviewDay,
  isGoldenKickDay,
  getEffectiveChampionConfig,
  getCompetitionTimeline,
  COMPETITION_PUBLIC_ENDED,
  CHAMPION_CONFIG,
} from '../competition/competitionEngine';

interface GamePageProps {
  testMode?: TestModeConfig | null;
  onExitTestMode?: () => void;
}

export const GamePage: React.FC<GamePageProps> = ({ testMode, onExitTestMode }) => {
  const isTestMode = Boolean(testMode?.active);
  const isPreviewChampion = Boolean(testMode?.previewChampion);
  const isPreviewMystery = Boolean(testMode?.previewMystery);
  const today =
    isTestMode && testMode?.simulatedDate ? testMode.simulatedDate : getSaoPauloDateString();
  const timeline = getCompetitionTimeline(today);
  const isTimedRound = isTestMode && isTimedKnockoutDay(today);
  const isVarRound = isTestMode && isVarReviewDay(today);
  const isGoldenRound = isTestMode && isGoldenKickDay(today);

  // Carrega as 5 perguntas correspondentes ao dia ativo (ou dia simulado no Modo Teste)
  const [questions, setQuestions] = useState<Question[]>(() => {
    const daily = getQuestionsForDate(today);
    return daily.length > 0 ? daily : storageService.getActiveQuestions();
  });
  const [theme, setTheme] = useState<GameTheme>(() => storageService.getTheme());
  const [webhookUrl, setWebhookUrl] = useState<string>(() => storageService.getWebhookUrl());
  const [varQuestionText, setVarQuestionText] = useState<string>(() => storageService.getVarQuestion());
  const [effectiveChampion, setEffectiveChampion] = useState(() => getEffectiveChampionConfig());
  const [day19Scenarios, setDay19Scenarios] = useState<GoldenKickScenario[]>(() =>
    storageService.getDay19Questions()
  );
  const [loadingDay19, setLoadingDay19] = useState(false);

  // Modo Diversão (pós-encerramento 2026: perguntas de 4 cantos sem login e ilimitado)
  const [isFunMode, setIsFunMode] = useState<boolean>(false);
  const [funModeCount, setFunModeCount] = useState<'5' | '25'>('5');

  // Atualiza perguntas ao alterar data simulada no Modo Teste ou alterações no storage
  useEffect(() => {
    if (isFunMode) return;
    const daily = getQuestionsForDate(today);
    setQuestions(daily.length > 0 ? daily : storageService.getActiveQuestions());
  }, [today, isFunMode]);

  // Busca perguntas dinâmicas do Dia 19 e configuração remota no Apps Script (apenas se em Modo Teste do Dia 19)
  useEffect(() => {
    if (!isTestMode) return;
    let cancelled = false;
    const loadRemote = async () => {
      if (isGoldenRound) setLoadingDay19(true);
      try {
        const [q19Res, cfg] = await Promise.all([
          sheetsSyncService.fetchQuestions19(webhookUrl),
          sheetsSyncService.fetchRemoteConfig(webhookUrl),
        ]);
        if (!cancelled) {
          if (q19Res.scenarios.length > 0) {
            setDay19Scenarios(q19Res.scenarios);
          }
          setEffectiveChampion(getEffectiveChampionConfig(cfg));
        }
      } finally {
        if (!cancelled) setLoadingDay19(false);
      }
    };
    loadRemote();
    return () => {
      cancelled = true;
    };
  }, [webhookUrl, isGoldenRound, isTestMode]);

  // Listen to storage changes so if admin updates, player receives it
  useEffect(() => {
    return storageService.subscribe(() => {
      if (!isFunMode) {
        const updatedDaily = getQuestionsForDate(today);
        setQuestions(updatedDaily.length > 0 ? updatedDaily : storageService.getActiveQuestions());
      }
      setTheme(storageService.getTheme());
      setWebhookUrl(storageService.getWebhookUrl());
      setVarQuestionText(storageService.getVarQuestion());
      setDay19Scenarios(storageService.getDay19Questions());
      setEffectiveChampion(getEffectiveChampionConfig());
    });
  }, [today, isFunMode]);

  // Game Flow State
  const [phase, setPhase] = useState<GamePhase>('START');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedCorner, setSelectedCorner] = useState<Corner | null>(null);
  const [records, setRecords] = useState<GameAnswerRecord[]>([]);
  const [playerInfo, setPlayerInfo] = useState<PlayerInfo>({ name: '', email: '' });
  const [eliminatedInfo, setEliminatedInfo] = useState<{
    name: string;
    email: string;
    eliminatedDate?: string;
  } | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  // Estados específicos das rodadas finais (18/11 VAR, 19/11 Chute de Ouro e Campeão)
  const [varResponse, setVarResponse] = useState<string>('');
  const [goldenKickAnswers, setGoldenKickAnswers] = useState<GoldenKickAnswer[]>([]);
  const [goldenKickSilentTenths, setGoldenKickSilentTenths] = useState<number>(0);
  const [showChampionPublic, setShowChampionPublic] = useState<boolean>(false);

  // Retomada automática de tentativa em andamento apenas enquanto a competição estava ativa
  useEffect(() => {
    if (isTestMode || COMPETITION_PUBLIC_ENDED || isGoldenRound) return;
    const inProg = storageService.getInProgressAttempt();
    if (inProg && inProg.date === today && inProg.email) {
      setPlayerInfo({ name: inProg.name, email: inProg.email });
      setScore(inProg.score || 0);
      setRecords(inProg.records || []);
      if (isVarRound && (inProg.currentIndex || 0) >= questions.length) {
        setPhase('VAR_REVIEW');
      } else {
        setCurrentIndex(inProg.currentIndex || 0);
        setPhase('AIMING');
      }
    }
  }, [today, isTestMode, isGoldenRound, isVarRound, questions.length]);

  // Cronômetro em décimos de segundo (Dia 17)
  const questionStartTimeRef = useRef<number | null>(null);
  const [currentQuestionTenths, setCurrentQuestionTenths] = useState<number>(0);
  const totalTimeTenths = records.reduce((acc, r) => acc + (r.responseTimeTenths || 0), 0);

  // Result of current kick
  const [currentResult, setCurrentResult] = useState<{
    isCorrect: boolean;
    ballCorner: Corner;
    keeperCorner: Corner;
  } | null>(null);

  // Cronômetro em décimos de segundo e áudio tic-tac exclusivamente durante AIMING na rodada cronometrada
  useEffect(() => {
    if (phase !== 'AIMING' || !isTimedRound) {
      sounds.stopTickTock();
      return;
    }

    const startTime = Date.now();
    questionStartTimeRef.current = startTime;
    setCurrentQuestionTenths(0);
    sounds.startTickTock();

    const intervalId = window.setInterval(() => {
      if (questionStartTimeRef.current !== null) {
        const elapsedTenths = Math.round(((Date.now() - questionStartTimeRef.current) / 1000) * 10) / 10;
        setCurrentQuestionTenths(elapsedTenths);
      }
    }, 100);

    return () => {
      window.clearInterval(intervalId);
      sounds.stopTickTock();
    };
  }, [phase, currentIndex, isTimedRound]);

  const handleToggleMute = () => {
    const muted = sounds.toggleMute();
    setIsMuted(muted);
  };

  // Inicia partida livre (Modo Diversão — perguntas fechadas de 4 cantos sem login)
  const handleStartFunGame = (mode: '5' | '25') => {
    const pool = [...storageService.getActiveQuestions()];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const selected = mode === '5' ? pool.slice(0, Math.min(5, pool.length)) : pool;

    setQuestions(selected);
    setIsFunMode(true);
    setFunModeCount(mode);
    setPlayerInfo({ name: 'Modo Diversão', email: '' });
    setCurrentIndex(0);
    setScore(0);
    setRecords([]);
    setSelectedCorner(null);
    setCurrentResult(null);
    setCurrentQuestionTenths(0);
    setVarResponse('');
    setGoldenKickAnswers([]);
    setGoldenKickSilentTenths(0);
    questionStartTimeRef.current = null;
    setPhase('AIMING');
  };

  // Start the match (Admin Test Mode)
  const handleStartGame = () => {
    setIsFunMode(false);
    setCurrentIndex(0);
    setScore(0);
    setRecords([]);
    setSelectedCorner(null);
    setCurrentResult(null);
    setCurrentQuestionTenths(0);
    setVarResponse('');
    setGoldenKickAnswers([]);
    setGoldenKickSilentTenths(0);
    questionStartTimeRef.current = null;

    if (isGoldenRound) {
      setPhase('GOLDEN_KICK');
    } else if (isTimedRound) {
      setPhase('TIMER_WARNING');
    } else {
      setPhase('AIMING');
    }
  };

  // Confirm pre-round timed warning modal (Dia 17)
  const handleConfirmTimedStart = () => {
    sounds.playWhistle();
    setPhase('AIMING');
  };

  // When participant clicks one of the 4 corners (A, B, C, D)
  const handleSelectCorner = (corner: Corner) => {
    if (phase !== 'AIMING' || questions.length === 0) return;

    let questionTenths: number | undefined;
    if (isTimedRound) {
      sounds.stopTickTock();
      const elapsed = questionStartTimeRef.current
        ? Math.round(((Date.now() - questionStartTimeRef.current) / 1000) * 10) / 10
        : currentQuestionTenths;
      questionTenths = elapsed;
      questionStartTimeRef.current = null;
      setCurrentQuestionTenths(elapsed);
      sounds.playCoachWhistle();
    }

    const currentQuestion = questions[currentIndex];
    const isCorrect = corner === currentQuestion.correta;

    let keeperCorner: Corner;
    if (!isCorrect) {
      keeperCorner = corner;
    } else {
      const allCorners: Corner[] = ['A', 'B', 'C', 'D'];
      const wrongCorners = allCorners.filter((c) => c !== currentQuestion.correta);
      keeperCorner = wrongCorners[Math.floor(Math.random() * wrongCorners.length)];
    }

    setSelectedCorner(corner);
    setCurrentResult({
      isCorrect,
      ballCorner: corner,
      keeperCorner,
    });
    setPhase('SHOOTING');
    sounds.playKick();

    setTimeout(() => {
      if (isCorrect) {
        setScore((prev) => prev + 1);
        sounds.playGoal();
      } else {
        sounds.playSave();
      }
      setPhase('RESULT_REVEAL');

      const newRecord: GameAnswerRecord = {
        questionId: currentQuestion.id || `q-${currentIndex}`,
        pergunta: currentQuestion.pergunta,
        userChoice: corner,
        userText: currentQuestion.respostas[corner],
        correctChoice: currentQuestion.correta,
        correctText: currentQuestion.respostas[currentQuestion.correta],
        isCorrect,
        ...(questionTenths !== undefined ? { responseTimeTenths: questionTenths } : {}),
      };

      setRecords((prev) => {
        const updated = [...prev, newRecord];
        if (!isTestMode && !isFunMode) {
          storageService.saveInProgressAttempt({
            email: playerInfo.email,
            name: playerInfo.name,
            date: today,
            currentIndex: currentIndex + 1,
            score: isCorrect ? score + 1 : score,
            records: updated,
          });
        }
        return updated;
      });

      setTimeout(() => {
        if (currentIndex + 1 < questions.length) {
          setCurrentIndex((prev) => prev + 1);
          setSelectedCorner(null);
          setCurrentResult(null);
          setPhase('AIMING');
        } else if (isVarRound && !isFunMode) {
          setPhase('VAR_REVIEW');
          sounds.playWhistle();
        } else {
          if (!isTestMode && !isFunMode) {
            storageService.clearInProgressAttempt();
          }
          setPhase('GAME_OVER');
          sounds.playWhistle();
        }
      }, 2600);
    }, 650);
  };

  const showingChampion =
    isPreviewChampion ||
    (!isTestMode && COMPETITION_PUBLIC_ENDED && !isFunMode && phase === 'START') ||
    (effectiveChampion.isReleased && showChampionPublic);
  const showingMystery = !showingChampion && isPreviewMystery;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-amber-400 selection:text-slate-950 font-sans">
      {/* 1. TOP BAR DO JOGADOR */}
      <header className="w-full bg-slate-900/90 border-b border-slate-800 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="font-['Press_Start_2P'] text-xs sm:text-sm text-amber-400 tracking-wider">
              {theme.title}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {isFunMode && !isTestMode && (
              <button
                type="button"
                onClick={() => {
                  sounds.playBlip();
                  setIsFunMode(false);
                  setPhase('START');
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar à Campeã</span>
              </button>
            )}

            {isTestMode && onExitTestMode && (
              <button
                type="button"
                onClick={() => {
                  sounds.stopTickTock();
                  onExitTestMode();
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao Painel</span>
              </button>
            )}

            <button
              onClick={handleToggleMute}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
              title={isMuted ? 'Ativar som' : 'Desativar som'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              <span className="hidden sm:inline">{isMuted ? 'Mudo' : 'Som 8-Bit'}</span>
            </button>
          </div>
        </div>
      </header>

      {isTestMode && (
        <div className="w-full bg-amber-950/70 border-b border-amber-500/40 px-4 py-2 text-center text-xs text-amber-200 flex items-center justify-center gap-2">
          <FlaskConical className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            {isPreviewChampion ? (
              <>
                <strong>Apresentação do Campeão</strong> · Prévia oficial da cerimônia de premiação
              </>
            ) : isPreviewMystery ? (
              <>
                <strong>Prévia Momento ACIM</strong> · Tela misteriosa pós-19/11 (antes da liberação do campeão)
              </>
            ) : (
              <>
                <strong>Modo Teste Admin</strong> · Rodada simulada:{' '}
                <span className="font-mono font-bold">{today.split('-').reverse().join('/')}</span> · Gravação na planilha desativada
              </>
            )}
          </span>
        </div>
      )}

      {/* 2. MAIN ARENA CONTENT */}
      <main className="flex-1 flex flex-col justify-center items-center px-3 sm:px-6 py-4 w-full max-w-6xl mx-auto">
        {showingChampion ? (
          <ChampionScreen
            championName={isPreviewChampion ? effectiveChampion.championName : CHAMPION_CONFIG.championName}
            championTitle={isPreviewChampion ? effectiveChampion.championTitle : CHAMPION_CONFIG.championTitle}
            onPlayForFun={!isTestMode ? handleStartFunGame : undefined}
            onExit={
              isPreviewChampion
                ? onExitTestMode
                : !COMPETITION_PUBLIC_ENDED
                ? () => setShowChampionPublic(false)
                : undefined
            }
            exitLabel={isPreviewChampion ? 'Voltar ao Painel' : 'Voltar ao Início'}
          />
        ) : showingMystery ? (
          <PostCompetitionMysteryScreen
            onExitPreview={isPreviewMystery ? onExitTestMode : undefined}
            exitLabel="Voltar ao Painel"
          />
        ) : questions.length === 0 && !isGoldenRound ? (
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl text-center max-w-md">
            <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto mb-3" />
            <h2 className="text-base font-bold text-white mb-2">Aguardando início da rodada</h2>
            <p className="text-xs text-slate-400">
              As perguntas da rodada estão sendo preparadas pela organização. Em breve o jogo estará disponível!
            </p>
          </div>
        ) : (
          <>
            {phase === 'START' && (
              <StartScreen
                theme={theme}
                playerInfo={playerInfo}
                onUpdatePlayer={setPlayerInfo}
                onStartGame={handleStartGame}
                onEliminated={(info) => {
                  setEliminatedInfo(info);
                  setPhase('ELIMINATED');
                }}
                onChampionLogin={() => {
                  setEffectiveChampion(getEffectiveChampionConfig());
                  setShowChampionPublic(true);
                }}
                onOpenChampionScreen={() => setShowChampionPublic(true)}
                totalQuestions={isGoldenRound ? day19Scenarios.length : questions.length}
                testMode={testMode}
              />
            )}

            {phase === 'ELIMINATED' && (
              <EliminatedScreen
                playerName={eliminatedInfo?.name || playerInfo.name}
                playerEmail={eliminatedInfo?.email || playerInfo.email}
                eliminatedDate={eliminatedInfo?.eliminatedDate}
                onBackToStart={() => setPhase('START')}
              />
            )}

            {phase === 'TIMER_WARNING' && (
              <TimerWarningModal
                playerName={playerInfo.name}
                totalQuestions={questions.length}
                onConfirmStart={handleConfirmTimedStart}
              />
            )}

            {(phase === 'AIMING' || phase === 'SHOOTING' || phase === 'RESULT_REVEAL') && (
              <div className="w-full flex flex-col items-center">
                <ScoreBoard
                  currentIndex={currentIndex}
                  totalQuestions={questions.length}
                  score={score}
                  records={records}
                  playerName={playerInfo.name}
                  theme={theme}
                  isMuted={isMuted}
                  onToggleMute={handleToggleMute}
                  isTimedRound={isTimedRound}
                  currentQuestionTenths={currentQuestionTenths}
                  totalTimeTenths={totalTimeTenths}
                />

                <StadiumField
                  question={questions[currentIndex]}
                  theme={theme}
                  phase={phase}
                  selectedCorner={selectedCorner}
                  onSelectCorner={handleSelectCorner}
                  result={currentResult}
                  isFunMode={isFunMode}
                />
              </div>
            )}

            {phase === 'VAR_REVIEW' && (
              <VarReviewModal
                playerName={playerInfo.name}
                questionText={varQuestionText}
                onConfirmVar={(text) => {
                  setVarResponse(text);
                  if (!isTestMode) {
                    storageService.clearInProgressAttempt();
                  }
                  setPhase('GAME_OVER');
                  sounds.playWhistle();
                }}
              />
            )}

            {phase === 'GOLDEN_KICK' && (
              loadingDay19 ? (
                <div className="bg-slate-900 border border-amber-400/40 p-8 rounded-2xl text-center max-w-md space-y-3">
                  <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
                  <h2 className="text-sm font-bold text-white">Carregando cenários da Grande Final...</h2>
                  <p className="text-xs text-slate-400">Buscando as questões oficiais configuradas pela gestão.</p>
                </div>
              ) : (
                <GoldenKickArena
                  scenarios={day19Scenarios}
                  playerName={playerInfo.name}
                  theme={theme}
                  onComplete={(answers, totalSilentTenths) => {
                    setGoldenKickAnswers(answers);
                    setGoldenKickSilentTenths(totalSilentTenths);
                    if (!isTestMode) {
                      storageService.clearInProgressAttempt();
                    }
                    setPhase('GAME_OVER');
                  }}
                />
              )
            )}

            {phase === 'GAME_OVER' && (
              <EndScreen
                score={score}
                totalQuestions={isGoldenRound && !isFunMode ? day19Scenarios.length : questions.length}
                records={records}
                playerInfo={playerInfo}
                theme={theme}
                webhookUrl={webhookUrl}
                isTimedRound={isTimedRound && !isFunMode}
                isTestMode={isTestMode}
                isFunMode={isFunMode}
                effectiveDate={today}
                varResponse={varResponse}
                isGoldenKick={isGoldenRound && !isFunMode}
                goldenKickAnswers={goldenKickAnswers}
                silentTimeTenths={goldenKickSilentTenths}
                onExitTestMode={onExitTestMode}
                onPlayAgain={isFunMode ? () => handleStartFunGame(funModeCount) : undefined}
                onBackToChampion={
                  isFunMode
                    ? () => {
                        sounds.playBlip();
                        setIsFunMode(false);
                        setPhase('START');
                      }
                    : undefined
                }
              />
            )}
          </>
        )}
      </main>

      {/* 3. SUBTLE FOOTER */}
      <footer className="w-full border-t border-slate-800/80 py-3 px-4 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <span>{theme.title} · Pênalti dos 4 Cantos do Gol</span>
          <span className="text-[11px] font-mono text-slate-500">Copa SGQ ACIM</span>
        </div>
      </footer>
    </div>
  );
};
