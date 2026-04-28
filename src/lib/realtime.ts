export type RoomLinkPayload = {
  url: string;
  sentAt: string;
  id: string;
};

export type RoomState = {
  lastLink?: RoomLinkPayload | null;
  phoneConnectedAt?: string | null;
  clearedAt?: string | null;
};

export type RoomListener = {
  close: () => void;
};

const databaseUrl = (import.meta.env.VITE_FIREBASE_DATABASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

function assertFirebaseConfigured() {
  if (!databaseUrl) {
    throw new Error('Firebase Realtime Database URL не настроен.');
  }
}

function roomUrl(roomId: string) {
  assertFirebaseConfigured();
  return `${databaseUrl}/rooms/${encodeURIComponent(roomId)}.json`;
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function isRealtimeConfigured() {
  return Boolean(databaseUrl);
}

export function getRealtimeConfigMessage() {
  return 'Для GitHub Pages добавьте VITE_FIREBASE_DATABASE_URL в переменные репозитория.';
}

export async function markPhoneConnected(roomId: string) {
  await patchRoom(roomId, {
    phoneConnectedAt: new Date().toISOString(),
  });
}

export async function sendRoomLink(roomId: string, url: string) {
  const payload: RoomLinkPayload = {
    url,
    sentAt: new Date().toISOString(),
    id: createId(),
  };

  await patchRoom(roomId, {
    lastLink: payload,
  });

  return payload;
}

export async function clearRoomScreen(roomId: string) {
  await patchRoom(roomId, {
    lastLink: null,
    clearedAt: new Date().toISOString(),
  });
}

async function patchRoom(roomId: string, payload: Partial<RoomState>) {
  const response = await fetch(roomUrl(roomId), {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Firebase request failed: ${response.status}`);
  }
}

export function listenRoom(roomId: string, onState: (state: RoomState) => void, onError: (error: string) => void): RoomListener {
  assertFirebaseConfigured();

  let state: RoomState = {};
  const events = new EventSource(roomUrl(roomId));

  function applyFirebaseEvent(raw: string) {
    const event = JSON.parse(raw) as { path: string; data: unknown };

    if (event.path === '/') {
      state = (event.data && typeof event.data === 'object' ? event.data : {}) as RoomState;
      onState(state);
      return;
    }

    const key = event.path.replace(/^\//, '') as keyof RoomState;
    state = {
      ...state,
      [key]: event.data,
    };
    onState(state);
  }

  events.addEventListener('put', (event) => {
    applyFirebaseEvent((event as MessageEvent).data);
  });

  events.addEventListener('patch', (event) => {
    const patch = JSON.parse((event as MessageEvent).data) as { path: string; data: Partial<RoomState> };
    state = {
      ...state,
      ...patch.data,
    };
    onState(state);
  });

  events.onerror = () => {
    onError('Нет соединения с Firebase Realtime Database.');
  };

  return {
    close: () => events.close(),
  };
}

export function createSendUrl(roomId: string) {
  const basePath = `${window.location.origin}${window.location.pathname}`;
  return `${basePath}#/send/${roomId}`;
}
