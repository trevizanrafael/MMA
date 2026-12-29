/** Diferença de OVR em que o favorito fica dez vezes mais provável que o azarão. */
const OVR_SCALE = 25;

export const winProbability = (ovr: number, opponentOvr: number) => 1 / (1 + 10 ** ((opponentOvr - ovr) / OVR_SCALE));
