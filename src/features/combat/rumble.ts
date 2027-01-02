/** Vibra o controle em uso e, no celular, o aparelho. `power` de 0 a 1. */
export function rumble(power: number): void {
  if (power <= 0) return;
  const duration = Math.round(40 + power * 220);
  const pad = navigator.getGamepads?.().find((each) => each?.connected);
  // Nem todo controle vibra; e falhar aqui não pode atrapalhar a luta.
  void pad?.vibrationActuator?.playEffect('dual-rumble', { duration, strongMagnitude: power, weakMagnitude: power * 0.6 }).catch(() => undefined);
  if (!pad && window.matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(Math.round(duration * 0.5));
}
