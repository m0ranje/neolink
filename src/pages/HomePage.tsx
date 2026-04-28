import { ArrowRight, MonitorUp, Smartphone } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Brand } from '../components/Brand';
import { Shell } from '../components/Shell';
import { cleanRoomId } from '../lib/room';

export function HomePage() {
  const [roomCode, setRoomCode] = useState('');
  const navigate = useNavigate();

  function handleJoin(event: FormEvent) {
    event.preventDefault();
    const clean = cleanRoomId(roomCode);
    if (clean) navigate(`/send/${clean}`);
  }

  return (
    <Shell>
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-6 sm:px-8 lg:px-10">
        <header className="flex items-center justify-between">
          <Brand compact />
          <div className="hidden rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white/70 sm:block">
            Быстрый мост для Smart TV
          </div>
        </header>

        <div className="grid flex-1 items-center gap-8 py-10 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="animate-fadeUp">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-bold uppercase tracking-[0.18em] text-white/60">
              NeoLink
            </div>
            <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-normal text-white sm:text-5xl lg:text-7xl">
              Ссылки с телефона на телевизор
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/70 sm:text-xl">
              Откройте NeoLink на большом экране, отсканируйте QR-code и отправляйте сайты, видео или фильмы без кабелей и лишних настроек.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link className="neon-button group" to="/tv">
                <MonitorUp className="h-5 w-5" />
                Открыть NeoLink на телевизоре
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <a className="ghost-button" href="#phone-connect">
                <Smartphone className="h-5 w-5" />
                Подключиться с телефона
              </a>
            </div>
          </div>

          <div id="phone-connect" className="animate-fadeUp rounded-3xl border border-white/20 bg-white/10 p-5 shadow-neon backdrop-blur-2xl sm:p-7">
            <div className="rounded-2xl border border-white/10 bg-black/70 p-5">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Код комнаты</h2>
                  <p className="mt-1 text-sm text-white/50">Если у вас есть код комнаты, подключитесь вручную.</p>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/10 text-white">
                  <Smartphone className="h-6 w-6" />
                </div>
              </div>
              <form className="space-y-4" onSubmit={handleJoin}>
                <input
                  className="neon-input text-center text-2xl font-black uppercase tracking-[0.25em]"
                  maxLength={12}
                  placeholder="A7K9Q2"
                  value={roomCode}
                  onChange={(event) => setRoomCode(cleanRoomId(event.target.value))}
                />
                <button className="neon-button w-full justify-center" type="submit">
                  Подключиться
                  <ArrowRight className="h-5 w-5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
}
