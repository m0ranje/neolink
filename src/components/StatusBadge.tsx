import { CircleCheck, Loader2, PlugZap, Radio, WifiOff } from 'lucide-react';

export type TvStatus = 'waiting' | 'phone_connected' | 'link_received' | 'opening' | 'tv_disconnected' | 'blocked' | 'embedded' | 'direct';

const statusText: Record<TvStatus, string> = {
  waiting: 'Ожидание ссылки',
  phone_connected: 'Телефон подключен',
  link_received: 'Ссылка получена',
  opening: 'Открываем сайт',
  tv_disconnected: 'Экран отключен',
  blocked: 'Открытие ограничено',
  embedded: 'Сайт открыт',
  direct: 'Нужно открыть напрямую',
};

export function StatusBadge({ status }: { status: TvStatus }) {
  const Icon =
    status === 'waiting'
      ? Loader2
      : status === 'phone_connected'
        ? PlugZap
        : status === 'blocked' || status === 'direct' || status === 'tv_disconnected'
          ? WifiOff
          : status === 'embedded'
            ? CircleCheck
            : Radio;

  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-neon backdrop-blur-xl">
      <Icon className={`h-4 w-4 ${status === 'waiting' || status === 'opening' ? 'animate-spin' : ''}`} />
      {statusText[status]}
    </div>
  );
}
