import { ExternalLink, Maximize2, MonitorX, ShieldCheck, ShieldOff, Trash2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Brand } from '../components/Brand';
import { Shell } from '../components/Shell';
import { StatusBadge, type TvStatus } from '../components/StatusBadge';
import { clearRoomScreen, createSendUrl, getRealtimeConfigMessage, isRealtimeConfigured, listenRoom } from '../lib/realtime';
import { createRoomId } from '../lib/room';
import { inspectUrl } from '../lib/security';

type IncomingLink = {
  url: string;
  sentAt: string;
};

const aboutTerminalText = [
  'ТЕРМИНАЛ',
  '',
  '> author: m0ranje',
  '> project: NeoLink',
  '',
  'NeoLink — сервис для быстрой отправки ссылок с телефона на телевизор.',
  'Откройте TV-экран, отсканируйте QR-code и отправьте сайт, видео или фильм на большой экран.',
  '',
  'Frontend: React + TypeScript + Vite',
  'Hosting: GitHub Pages',
  'Realtime: Firebase Realtime Database',
  'UI: Tailwind CSS',
  '',
  '❤️ с любовью от m0ranje',
].join('\n');

export function TvPage() {
  const [roomId] = useState(() => createRoomId());
  const [status, setStatus] = useState<TvStatus>('waiting');
  const [currentLink, setCurrentLink] = useState<IncomingLink | null>(null);
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [safeMode, setSafeMode] = useState(true);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'about'>('home');
  const [terminalText, setTerminalText] = useState('');
  const [embedState, setEmbedState] = useState<'idle' | 'loading' | 'loaded' | 'blocked'>('idle');
  const [message, setMessage] = useState('Отсканируйте QR-code телефоном и отправьте ссылку на этот экран.');
  const loadTimer = useRef<number | null>(null);

  const sendUrl = useMemo(() => createSendUrl(roomId), [roomId]);

  useEffect(() => {
    if (!isRealtimeConfigured()) {
      setStatus('blocked');
      setMessage(getRealtimeConfigMessage());
      return undefined;
    }

    let lastLinkId = '';

    const listener = listenRoom(
      roomId,
      (room) => {
        if (room.phoneConnectedAt && !room.lastLink) {
          setStatus('phone_connected');
        }

        if (!room.lastLink) {
          if (!embedUrl) setStatus(room.phoneConnectedAt ? 'phone_connected' : 'waiting');
          return;
        }

        if (room.lastLink.id !== lastLinkId) {
          lastLinkId = room.lastLink.id;
          setCurrentLink(room.lastLink);
          setStatus('link_received');
        }
      },
      (error) => {
        setStatus('blocked');
        setMessage(error);
      },
    );

    return () => {
      listener.close();
    };
  }, [embedUrl, roomId]);

  useEffect(() => {
    if (!currentLink) return;

    setStatus('opening');
    setMessage('Проверяем ссылку и открываем её в безопасном окне.');

    const checked = safeMode ? inspectUrl(currentLink.url) : { ok: true, normalizedUrl: currentLink.url };
    if (!checked.ok || !checked.normalizedUrl) {
      setEmbedUrl(null);
      setEmbedState('blocked');
      setStatus('blocked');
      setMessage(checked.reason ?? 'Сайт нельзя открыть внутри NeoLink.');
      return;
    }

    setEmbedUrl(checked.normalizedUrl);
    setEmbedState('loading');

    if (loadTimer.current) window.clearTimeout(loadTimer.current);
    loadTimer.current = window.setTimeout(() => {
      setEmbedState((state) => {
        if (state === 'loaded') return state;
        setStatus('direct');
        setMessage('Сайт запрещает встраивание или защищён DRM/CORS/X-Frame-Options. Откройте ссылку напрямую.');
        return 'blocked';
      });
    }, 4500);

    return () => {
      if (loadTimer.current) window.clearTimeout(loadTimer.current);
    };
  }, [currentLink, safeMode]);

  useEffect(() => {
    if (activeTab !== 'about') {
      setTerminalText('');
      return;
    }

    setTerminalText('');
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTerminalText(aboutTerminalText.slice(0, index));

      if (index >= aboutTerminalText.length) {
        window.clearInterval(timer);
      }
    }, 18);

    return () => window.clearInterval(timer);
  }, [activeTab]);

  function onIframeLoad() {
    if (loadTimer.current) window.clearTimeout(loadTimer.current);
    setEmbedState('loaded');
    setStatus('embedded');
    setMessage('Сайт открыт во встроенном безопасном окне.');
  }

  function clearScreen() {
    if (loadTimer.current) window.clearTimeout(loadTimer.current);
    setCurrentLink(null);
    setEmbedUrl(null);
    setEmbedState('idle');
    setStatus('waiting');
    setMessage('Отсканируйте QR-code телефоном и отправьте ссылку на этот экран.');
  }

  async function emitClear() {
    if (isRealtimeConfigured()) {
      await clearRoomScreen(roomId).catch(() => undefined);
    }
    clearScreen();
  }

  async function enterFullscreen() {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => undefined);
    } else {
      await document.exitFullscreen().catch(() => undefined);
    }
  }

  if (embedUrl) {
    return (
      <Shell className="tv-grid">
        <section className="relative h-screen w-screen overflow-hidden bg-black">
          <button
            aria-expanded={controlsOpen}
            aria-label="Показать панель NeoLink"
            className="absolute right-4 top-4 z-40 grid h-12 w-12 place-items-center rounded-full border border-white/15 bg-black/70 text-white shadow-neon backdrop-blur-xl transition hover:bg-black/90"
            type="button"
            onClick={() => setControlsOpen((value) => !value)}
          >
            <Maximize2 className={`h-5 w-5 transition-transform ${controlsOpen ? 'rotate-45' : ''}`} />
          </button>

          {controlsOpen && (
            <div className="absolute right-4 top-20 z-40 flex max-w-[calc(100vw-2rem)] flex-col gap-2 rounded-2xl border border-white/10 bg-black/76 p-2 shadow-neon backdrop-blur-xl">
              <StatusBadge status={status} />
              <button
                className="ghost-button min-h-10 justify-start px-3 py-2 text-sm"
                type="button"
                onClick={() => {
                  setSafeMode((value) => !value);
                  setControlsOpen(false);
                }}
              >
                {safeMode ? <ShieldCheck className="h-4 w-4" /> : <ShieldOff className="h-4 w-4" />}
                {safeMode ? 'Безопасно' : 'Расширенно'}
              </button>
              <button
                className="ghost-button min-h-10 justify-start px-3 py-2 text-sm"
                type="button"
                onClick={() => {
                  void enterFullscreen();
                  setControlsOpen(false);
                }}
              >
                <Maximize2 className="h-4 w-4" />
                Fullscreen
              </button>
              <button className="ghost-button min-h-10 justify-start px-3 py-2 text-sm" type="button" onClick={() => void emitClear()}>
                <Trash2 className="h-4 w-4" />
                Очистить
              </button>
            </div>
          )}

          <div className="absolute inset-0 overflow-hidden bg-black">
            {embedState === 'loading' && (
              <div className="absolute inset-0 z-20 grid place-items-center bg-black/90 text-center">
                <div>
                  <div className="mx-auto mb-5 h-16 w-16 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                  <div className="text-2xl font-black">Открываем сайт</div>
                  <div className="mt-2 text-white/60">Если сайт не разрешает iframe, появится прямое открытие.</div>
                </div>
              </div>
            )}

            {embedState === 'blocked' ? (
              <div className="grid h-screen w-screen place-items-center p-6 text-center">
                <div className="max-w-2xl">
                  <MonitorX className="mx-auto mb-5 h-16 w-16 text-white/75" />
                  <h2 className="text-4xl font-black text-white">Нельзя открыть внутри NeoLink</h2>
                  <p className="mt-4 text-lg leading-8 text-white/70">{message}</p>
                  {currentLink && (
                    <a className="neon-button mx-auto mt-7 w-fit" href={currentLink.url} target="_blank" rel="noreferrer">
                      <ExternalLink className="h-5 w-5" />
                      Открыть сайт в новом окне
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <iframe
                className="absolute inset-0 h-screen w-screen border-0 bg-black"
                src={embedUrl}
                title="NeoLink secure viewer"
                sandbox={safeMode ? 'allow-scripts allow-same-origin allow-forms allow-presentation' : 'allow-scripts allow-same-origin allow-forms allow-presentation allow-popups allow-modals'}
                referrerPolicy="no-referrer"
                allow="fullscreen; encrypted-media; picture-in-picture"
                onLoad={onIframeLoad}
              />
            )}
          </div>
        </section>
      </Shell>
    );
  }

  return (
    <Shell className="tv-grid">
      <section className="mx-auto flex min-h-screen w-full max-w-[1280px] flex-col px-6 py-5 md:px-10">
        <header className="grid grid-cols-[1fr_auto_1fr] items-center">
          <div />
          <nav className="flex items-center gap-8 text-lg font-bold text-white">
            <button
              className={`pb-3 transition ${activeTab === 'home' ? 'border-b-2 border-white text-white' : 'text-white/70 hover:text-white'}`}
              type="button"
              onClick={() => setActiveTab('home')}
            >
              Главная
            </button>
            <button
              className={`pb-3 transition ${activeTab === 'about' ? 'border-b-2 border-white text-white' : 'text-white/70 hover:text-white'}`}
              type="button"
              onClick={() => setActiveTab('about')}
            >
              О сервисе
            </button>
          </nav>
          <div className="justify-self-end">
            <StatusBadge status={status} />
          </div>
        </header>

        {activeTab === 'home' ? (
          <div className="grid flex-1 items-center gap-16 lg:grid-cols-[minmax(0,1fr)_330px]">
            <div className="max-w-[520px] animate-fadeUp lg:-translate-y-14 xl:-translate-y-16">
              <Brand hero />

              <p className="mt-6 text-[24px] font-medium leading-[1.45] text-white">
                Сервис для мгновенной отправки ссылок на ваш телевизор. Без регистрации. Откройте эту страницу на телевизоре, отсканируйте QR-code телефоном и отправьте ссылку на экран.
              </p>
            </div>

            <aside className="mx-auto flex w-full max-w-[330px] flex-col items-center justify-center rounded-[14px] border border-white/10 bg-white/10 p-6 text-white shadow-neon backdrop-blur-xl">
              <div className="w-full overflow-hidden rounded-[12px] bg-white">
                <QRCodeSVG
                  bgColor="#ffffff"
                  className="aspect-square h-auto w-full"
                  fgColor="#000000"
                  includeMargin
                  level="H"
                  value={sendUrl}
                />
              </div>

              <p className="mt-5 max-w-[240px] text-center text-[18px] font-black leading-[1.35] text-white">
                {isRealtimeConfigured() ? 'Отсканируйте код, чтобы продолжить' : 'Firebase не настроен'}
              </p>
              <p className="mt-3 max-w-[250px] text-center text-[16px] leading-[1.35] text-white/90">
                {isRealtimeConfigured() ? 'Используйте камеру. Либо перейдите по ссылке' : 'Добавьте VITE_FIREBASE_DATABASE_URL'}
              </p>
              <div className="mt-5 h-px w-full bg-white/15" />
              <a className="mt-5 text-center text-[17px] font-medium text-white underline-offset-4 hover:underline" href={sendUrl}>
                Ссылка для подключения
              </a>
            </aside>
          </div>
        ) : (
          <div className="grid flex-1 place-items-center py-6">
            <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/20 bg-black/78 shadow-neon backdrop-blur-xl">
              <div className="flex items-center gap-2 border-b border-white/15 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-white" />
                <span className="h-2.5 w-2.5 rounded-full border border-white/55" />
                <span className="h-2.5 w-2.5 rounded-full border border-white/25" />
                <span className="ml-3 font-mono text-xs uppercase tracking-[0.22em] text-white/55">neolink terminal</span>
              </div>
              <pre className="min-h-[320px] whitespace-pre-wrap px-5 py-5 font-mono text-[17px] font-semibold leading-[1.45] text-white">
                {terminalText}
                <span className="animate-pulse">_</span>
              </pre>
            </div>
          </div>
        )}
      </section>
    </Shell>
  );
}
