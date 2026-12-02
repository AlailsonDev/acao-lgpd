// Nomes das animações usadas pelo jogo. Cada nome corresponde a um clipe de captura de movimento
// na biblioteca de animações (anims-m.glb / anims-f.glb), gerada da Microsoft Rocketbox.
export type AnimName =
  | 'idle' | 'walk' | 'sit' | 'work' | 'talk' | 'sitTalk' | 'wave' | 'point'
  | 'celebrate' | 'worried' | 'interact' | 'use' | 'phone';

export const ALL_ANIMS: AnimName[] = ['idle', 'walk', 'sit', 'work', 'talk', 'sitTalk', 'wave', 'point', 'celebrate', 'worried', 'interact', 'use', 'phone'];
