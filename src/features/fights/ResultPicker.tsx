import { useId, useState } from 'react';
import type { CareerFighter } from '../../domain/career/career';
import {
  DECISIONS,
  METHODS_FOR,
  ROUND_SECONDS,
  SUBMISSIONS,
  type DecisionType,
  type FixedEnding,
  type Submission,
} from '../../domain/fight/ending';
import type { Outcome } from '../../domain/fighter/record';
import { splitName } from '../../i18n/format';
import { DECISION_NAMES, formatClock, METHOD_NAMES, SUBMISSION_NAMES } from '../../i18n/narration';
import { t } from '../../i18n/ptBR';
import { Button } from '../../ui/Button';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import { Modal } from '../../ui/Modal';
import styles from './ResultPicker.module.css';

const OUTCOMES = ['win', 'loss', 'draw', 'nc'] as const;
const STEP_SECONDS = 5;
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
type Method = FixedEnding['method'];

interface ResultPickerProps {
  rounds: 3 | 5;
  red: CareerFighter;
  blue: CareerFighter;
  /** Precisa ser estável entre renderizações. */
  onClose: () => void;
  onConfirm: (outcome: Outcome, ending: FixedEnding) => void;
}

/** Quem venceu, como, em que round e a que tempo. Só aparece o que combina com o que já foi escolhido. */
export function ResultPicker({ rounds, red, blue, onClose, onConfirm }: ResultPickerProps) {
  const timeId = useId();
  const [outcome, setOutcome] = useState<Outcome>('win');
  const [chosen, setChosen] = useState<Method>('ko');
  const [submission, setSubmission] = useState<Submission>('rearNaked');
  const [decision, setDecision] = useState<DecisionType>('unanimous');
  const [round, setRound] = useState(1);
  const [second, setSecond] = useState(150);

  const methods = METHODS_FOR[outcome];
  const method = methods.includes(chosen) ? chosen : (methods[0] ?? 'decision');
  const ending: FixedEnding =
    method === 'decision'
      ? { method, type: decision, cards: null }
      : { method, round, second, submission: method === 'submission' ? submission : null };

  const winner = { win: red.name, loss: blue.name, draw: null, nc: null }[outcome];
  const how =
    ending.method === 'decision'
      ? outcome === 'draw'
        ? `nas papeletas, depois de ${rounds} rounds`
        : `por decisão ${DECISION_NAMES[ending.type]}`
      : `por ${METHOD_NAMES[ending.method].toLowerCase()}${ending.submission ? ` (${SUBMISSION_NAMES[ending.submission]})` : ''}, aos ${formatClock(second)} do round ${round}`;
  return (
    <Modal
      title={t.career.choose}
      onClose={onClose}
      isWide
      actions={
        <>
          <Button onClick={onClose}>{t.cancel}</Button>
          <Button variant="primary" onClick={() => onConfirm(outcome, ending)}>
            {t.career.confirmResult}
          </Button>
        </>
      }
    >
      <div className={styles.form}>
        <ChoiceGroup
          label="Resultado"
          options={OUTCOMES.map((value) => ({ value, label: t.career.outcomes[value] }))}
          value={outcome}
          onChange={setOutcome}
        />
        {methods.length > 1 && (
          <ChoiceGroup
            label="Como"
            options={methods.map((value) => ({ value, label: METHOD_NAMES[value] }))}
            value={method}
            onChange={setChosen}
          />
        )}
        {method === 'submission' && (
          <ChoiceGroup
            label="Golpe"
            options={SUBMISSIONS.map((value) => ({ value, label: capitalize(SUBMISSION_NAMES[value]) }))}
            value={submission}
            onChange={setSubmission}
          />
        )}
        {method === 'decision' ? (
          <ChoiceGroup
            label="Juízes"
            options={DECISIONS.map((value) => ({ value, label: capitalize(DECISION_NAMES[value]) }))}
            value={decision}
            onChange={setDecision}
          />
        ) : (
          <>
            <ChoiceGroup
              label="Round"
              options={Array.from({ length: rounds }, (_, index) => ({ value: String(index + 1), label: String(index + 1) }))}
              value={String(round)}
              onChange={(value) => setRound(Number(value))}
            />
            <div className={styles.time}>
              <label htmlFor={timeId}>Tempo</label>
              <input
                id={timeId}
                type="range"
                min={STEP_SECONDS}
                max={ROUND_SECONDS}
                step={STEP_SECONDS}
                value={second}
                aria-valuetext={formatClock(second)}
                onChange={(event) => setSecond(Number(event.target.value))}
              />
              <output htmlFor={timeId}>{formatClock(second)}</output>
            </div>
          </>
        )}
        <p className={styles.summary} aria-live="polite">
          <strong>{winner ? `${splitName(winner).last} vence` : t.career.outcomes[outcome]}</strong> {how}.
        </p>
        <p>{t.career.chooseText}</p>
      </div>
    </Modal>
  );
}
