import type { Corner } from '../../domain/combat/state';
import type { Side } from '../../domain/fight/ending';
import type { ArenaLook } from '../orgs/orgTheme';
import type { FightControls } from './controls';
import type { EntranceCue } from './entranceScript';
import type { Blow } from './impact';
import type { FighterLook } from './render/fighterModel';
import type { Venue } from './render/fightScene';
import type { Callout, Snapshot } from './snapshot';

/** Cinturão em jogo: quem entra com ele e a ilustração da peça. */
export interface BeltAtStake {
  holder: Side | null;
  image: HTMLImageElement;
}

export interface SessionSetup {
  canvas: HTMLCanvasElement;
  corners: Record<Side, Corner>;
  looks: Record<Side, FighterLook>;
  /** Nomes nos telões das entradas. */
  names: Record<Side, string>;
  rounds: 3 | 5;
  venue: Venue;
  arena: ArenaLook;
  belt: BeltAtStake | null;
  controls: FightControls;
  isStill: boolean;
  onChange: (snapshot: Snapshot) => void;
  onCallout: (callout: Callout) => void;
  onEntrance: (cue: EntranceCue) => void;
  /** Golpe que o jogador sente na tela. */
  onBlow: (blow: Blow) => void;
}
