import { useRef, useState, type PointerEvent } from 'react';
import type { Direction, Position, SubmissionFight } from '../../domain/combat/state';
import { combatText as text, moveNames } from '../../i18n/combat';
import { useInput } from '../../input/inputContext';
import { isOutOfPlace, moveFor, SLOTS, type FightControls, type Stance } from './controls';
import styles from './TouchControls.module.css';

const REACH = 52;
const DIRECTIONS: readonly Direction[] = ['up', 'left', 'right', 'down'];
const ARROWS: Record<Direction, string> = { up: '▲', left: '◀', right: '▶', down: '▼' };

function Stick({ controls }: { controls: FightControls }) {
  const center = useRef({ x: 0, y: 0 });
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const move = (x: number, y: number) => {
    const size = Math.max(1, Math.hypot(x, y) / REACH);
    const next = { x: x / size, y: y / size };
    setKnob(next);
    controls.setTouch({ x: next.x / REACH, y: -next.y / REACH });
  };
  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    const box = event.currentTarget.getBoundingClientRect();
    center.current = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    move(event.clientX - center.current.x, event.clientY - center.current.y);
  };
  const isHeld = (event: PointerEvent<HTMLDivElement>) => event.currentTarget.hasPointerCapture(event.pointerId);
  return (
    <div
      className={styles.stick}
      onPointerDown={onDown}
      onPointerMove={(event) => isHeld(event) && move(event.clientX - center.current.x, event.clientY - center.current.y)}
      onPointerUp={() => move(0, 0)}
      onPointerCancel={() => move(0, 0)}
    >
      <span style={{ translate: `${knob.x}px ${knob.y}px` }} />
    </div>
  );
}

interface TouchControlsProps {
  controls: FightControls;
  stance: Stance;
  position: Position | null;
  submission: SubmissionFight | null;
}

/** Direcional e botões para jogar na tela. Somem quando o jogador usa teclado ou controle. */
export function TouchControls({ controls, stance, position, submission }: TouchControlsProps) {
  const { device } = useInput();
  const [isShifted, setIsShifted] = useState(false);
  if (device !== 'pointer' || !window.matchMedia('(any-pointer: coarse)').matches) return null;
  if (submission) {
    return (
      <div className={styles.arrows}>
        {DIRECTIONS.map((direction) => (
          <button key={direction} type="button" data-to={direction} onPointerDown={() => controls.point(direction)}>
            {ARROWS[direction]}
          </button>
        ))}
      </div>
    );
  }
  const shift = () => {
    controls.setTouch({ isShifted: !isShifted });
    setIsShifted(!isShifted);
  };
  const block = (isBlocking: boolean) => controls.setTouch({ isBlocking });
  return (
    <div className={styles.touch}>
      <div className={styles.left}>
        <button type="button" className={styles.block} onPointerDown={() => block(true)} onPointerUp={() => block(false)} onPointerCancel={() => block(false)} onPointerLeave={() => block(false)}>
          {text.block}
        </button>
        {(stance === 'standing' || stance === 'holding') && <Stick controls={controls} />}
      </div>
      <div className={styles.buttons}>
        {stance === 'standing' && (
          <button type="button" aria-pressed={isShifted} className={styles.shift} onPointerDown={shift}>
            {text.shiftShort}
          </button>
        )}
        {SLOTS.map((slot) => {
          const move = moveFor(stance, slot, isShifted);
          return (
            move && !isOutOfPlace(move, position) && (
              <button key={slot} type="button" data-slot={slot} onPointerDown={() => controls.press(slot, isShifted)}>
                {moveNames[move]}
              </button>
            )
          );
        })}
      </div>
    </div>
  );
}
