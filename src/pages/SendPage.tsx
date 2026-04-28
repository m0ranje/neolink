import { CheckCircle2, ClipboardPaste, Eraser, History, Send, Signal, Trash2 } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Brand } from '../components/Brand';
import { Shell } from '../components/Shell';
import { getRealtimeConfigMessage, isRealtimeConfigured, markPhoneConnected, sendRoomLink } from '../lib/realtime';
import { clearHistory, readHistory, writeHistory } from '../lib/storage';
import { normalizeHttpUrl } from '../lib/security';

type SendResult = {
  ok: boolean;
  message: string;
};

export function SendPage() {
  const { roomId = '' } = useParams();
  const [url, setUrl] = useState('');
  const [history, setHistory] = useState<string[]>(() => readHistory());
  const [connected, setConnected] = useState(() => isRealtimeConfigured());
  const [result, setResult] = useState<SendResult | null>(null);
  const displayRoom = useMemo(() => roomId.toUpperCase(), [roomId]);

  useEffect(() => {
    if (!isRealtimeConfigured()) {
      setConnected(false);
      setResult({ ok: false, message: getRealtimeConfigMessage() });
      return;
    }

    setConnected(true);
    void markPhoneConnected(roomId).catch(() => {
      setConnected(false);
      setResult({ ok: false, message: 'Не удалось подключиться к Firebase Realtime Database.' });
    });
  }, [roomId]);

  async function sendLink(event: FormEvent) {
    event.preventDefault();
    const checked = normalizeHttpUrl(url);

    if (!checked.ok || !checked.normalizedUrl) {
      setResult({ ok: false, message: checked.reason ?? 'Некорректная ссылка.' });
      return;
    }

    const normalizedUrl = checked.normalizedUrl;

    if (!isRealtimeConfigured()) {
      setResult({ ok: false, message: getRealtimeConfigMessage() });
      return;
    }

    try {
      await sendRoomLink(roomId, normalizedUrl);
      setHistory(writeHistory(normalizedUrl));
      setResult({ ok: true, message: 'Ссылка отправлена на телевизор' });
    } catch {
      setResult({ ok: false, message: 'Не удалось отправить ссылку. Проверьте Firebase rules и интернет.' });
    }
  }

  function clearAll() {
    setUrl('');
    setResult(null);
  }

  function clearStoredHistory() {
    clearHistory();
    setHistory([]);
  }

  return (
    <Shell>
      <section className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-5 py-6">
        <header className="flex items-center justify-between gap-4">
          <Link to="/">
            <Brand compact />
          </Link>
          <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold ${connected ? 'border-white/25 bg-white/10 text-white' : 'border-white/10 bg-white/5 text-white/50'}`}>
            <Signal className="h-4 w-4" />
            {connected ? 'Онлайн' : 'Подключение'}
          </div>
        </header>

        <div className="flex flex-1 items-center py-8">
          <div className="w-full animate-fadeUp rounded-3xl border border-white/20 bg-white/10 p-5 shadow-neon backdrop-blur-2xl sm:p-7">
            <div className="mb-6">
              <div className="text-sm font-bold uppercase tracking-[0.24em] text-white/50">Комната {displayRoom}</div>
              <h1 className="mt-2 text-4xl font-black leading-tight text-white">Отправить ссылку</h1>
            </div>

            <form className="space-y-4" onSubmit={sendLink}>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-white/70">Сайт, видео или фильм</span>
                <div className="relative">
                  <ClipboardPaste className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
                  <input
                    className="neon-input pl-12"
                    inputMode="url"
                    placeholder="https://example.com/video"
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                  />
                </div>
              </label>

              {result && (
                <div className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${result.ok ? 'border-white/25 bg-white/10 text-white' : 'border-white/20 bg-black/60 text-white/75'}`}>
                  {result.message}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <button className="neon-button justify-center" type="submit">
                  <Send className="h-5 w-5" />
                  Открыть на телевизоре
                </button>
                <button className="ghost-button justify-center" type="button" onClick={clearAll}>
                  <Eraser className="h-5 w-5" />
                  Очистить
                </button>
              </div>
            </form>

            <div className="mt-7 rounded-2xl border border-white/10 bg-black/50 p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-white">
                  <History className="h-4 w-4 text-white/70" />
                  Последние ссылки
                </div>
                {history.length > 0 && (
                  <button className="icon-button" type="button" aria-label="Очистить историю" onClick={clearStoredHistory}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="flex items-center gap-2 rounded-xl border border-dashed border-white/10 px-4 py-5 text-sm text-white/40">
                  <CheckCircle2 className="h-4 w-4" />
                  История появится после отправки.
                </div>
              ) : (
                <div className="space-y-2">
                  {history.map((item) => (
                    <button
                      className="w-full truncate rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-left text-sm text-white/75 transition hover:border-white/40 hover:bg-white/10"
                      key={item}
                      type="button"
                      onClick={() => setUrl(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
}
