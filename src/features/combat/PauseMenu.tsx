import { combatText as text } from '../../i18n/combat';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { ControlsHelp } from './ControlsHelp';

export function PauseMenu({ onResume, onLeave }: { onResume: () => void; onLeave: () => void }) {
  return (
    <Modal
      title={text.paused}
      onClose={onResume}
      isWide
      startsOnAction
      actions={
        <>
          <Button variant="primary" onClick={onResume}>
            {text.resume}
          </Button>
          <Button variant="danger" onClick={onLeave}>
            {text.leave}
          </Button>
        </>
      }
    >
      <ControlsHelp />
      <p>{text.leaveHint}</p>
    </Modal>
  );
}
