// Barramento simples de eventos entre a interface (React) e o mundo 3D.
type Handler = (payload: any) => void;
const handlers = new Map<string, Set<Handler>>();

export const bus = {
  on(evt: string, h: Handler) {
    if (!handlers.has(evt)) handlers.set(evt, new Set());
    handlers.get(evt)!.add(h);
    return () => { handlers.get(evt)!.delete(h); };
  },
  emit(evt: string, payload?: any) {
    handlers.get(evt)?.forEach((h) => h(payload));
  },
};

/** Estado do mundo lido a cada quadro (fora do React, sem re-renderizar). */
export const world = {
  player: { x: 0, z: 0, facing: 0 },
  npcPos: new Map<string, { x: number; z: number; busy: boolean }>(),
  cameraYaw: 0,
  input: { x: 0, z: 0, run: false },
  interactRequested: false,
  touchLook: 0,
  frozen: false,
  talkingTo: null as string | null,
};
