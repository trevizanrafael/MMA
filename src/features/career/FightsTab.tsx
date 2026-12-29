import type { Career } from '../../domain/career/career';
import { t } from '../../i18n/ptBR';
import { Panel } from '../../ui/Panel';
import { FightHistory } from './FightHistory';

export function FightsTab({ career }: { career: Career }) {
  return (
    <Panel title={t.career.history}>
      <FightHistory career={career} />
    </Panel>
  );
}
