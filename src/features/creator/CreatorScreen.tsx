import { useCallback, useEffect, useRef, useState } from 'react';
import { replaceHash } from '../../app/navigation';
import { careerPath, newCareerPath } from '../../app/routes';
import { regionalDivisions } from '../../domain/athlete/regionalLeague';
import { createAthleteCareer } from '../../domain/career/createCareer';
import type { Catalog } from '../../domain/world/catalog';
import { creatorText as text } from '../../i18n/creator';
import { t } from '../../i18n/ptBR';
import { useActionHandler } from '../../input/inputContext';
import { useCatalog } from '../../services/providers/useCatalog';
import { saveCareer, type Slot } from '../../services/storage/careerRepository';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import { StatePanel } from '../../ui/StatePanel';
import { AthleteCard } from './AthleteCard';
import styles from './Creator.module.css';
import { EMPTY_DRAFT, missingIn, toProfile, type ChangeDraft, type Draft, type Missing } from './draft';
import { FightStep, GymStep, IdentityStep, OriginStep } from './steps';

const MAX_SEED = 2 ** 32;
const LAST_STEP = text.steps.length - 1;

interface WizardProps {
  slot: Slot;
  catalog: Catalog;
  step: number;
  goTo: (step: number) => void;
}

function Wizard({ slot, catalog, step, goTo }: WizardProps) {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [missing, setMissing] = useState<Missing | null>(null);
  const [failed, setFailed] = useState(false);
  const isStarting = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const change = useCallback<ChangeDraft>((changes) => {
    setDraft((current) => ({ ...current, ...changes }));
    setMissing(null);
  }, []);

  // Cada passo começa do alto, com o foco no título dele.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (!isFirstRender.current) {
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
    isFirstRender.current = false;
  }, [step]);

  const divisions = regionalDivisions(catalog);
  const profile = toProfile(draft);
  const start = async () => {
    if (isStarting.current) return;
    isStarting.current = true;
    try {
      const career = createAthleteCareer({
        catalog,
        profile,
        divisionId: draft.divisionId,
        saveId: crypto.randomUUID(),
        seed: Math.floor(Math.random() * MAX_SEED),
        updatedAt: new Date().toISOString(),
      });
      await saveCareer(slot, career, null);
      replaceHash(careerPath(slot));
    } catch {
      setFailed(true);
      isStarting.current = false;
    }
  };
  const proceed = () => {
    const gap = missingIn(step, draft);
    setMissing(gap);
    if (gap) return;
    if (step < LAST_STEP) goTo(step + 1);
    else void start();
  };

  return (
    <div className={styles.layout}>
      <AthleteCard profile={profile} divisionName={divisions.find(({ id }) => id === draft.divisionId)?.name ?? ''} />
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          proceed();
        }}
      >
        <ol className={styles.steps} aria-hidden="true">
          {text.steps.map((name, index) => (
            <li key={name} className={index <= step ? styles.reached : undefined}>
              {name}
            </li>
          ))}
        </ol>
        <h2 ref={heading} tabIndex={-1} className={styles.heading}>
          {text.steps[step]}
          <span className={styles.hidden}>
            , passo {step + 1} de {text.steps.length}
          </span>
        </h2>
        {step === 0 && <IdentityStep draft={draft} change={change} />}
        {step === 1 && <OriginStep draft={draft} change={change} />}
        {step === 2 && <FightStep draft={draft} change={change} divisions={divisions} />}
        {step === 3 && <GymStep draft={draft} change={change} />}
        {missing && <p role="alert">{text.required[missing]}</p>}
        {failed && <p role="alert">{text.notSaved}</p>}
        {/* Permite avançar com Enter nos campos de texto. */}
        <button type="submit" hidden />
        <div className={styles.footer}>
          {step > 0 && <Button onClick={() => goTo(step - 1)}>{text.previous}</Button>}
          <Button variant="primary" onClick={proceed}>
            {step === LAST_STEP ? text.start : text.next}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function CreatorScreen({ slot }: { slot: Slot }) {
  const { state, retry } = useCatalog();
  const [step, setStep] = useState(0);
  const leave = newCareerPath(slot);
  const goBack = useCallback(() => {
    if (step > 0) setStep(step - 1);
    else window.location.hash = leave;
  }, [step, leave]);
  useActionHandler('back', goBack);
  return (
    <Screen title={text.title} backHref={leave} onBack={goBack}>
      {state.status === 'loading' && <StatePanel kind="loading" title={t.roster.loading} />}
      {state.status === 'error' && (
        <StatePanel kind="error" title={t.roster.failed} action={<Button onClick={retry}>{t.roster.retry}</Button>}>
          {t.roster.failedText}
        </StatePanel>
      )}
      {state.status === 'ready' && <Wizard slot={slot} catalog={state.catalog} step={step} goTo={setStep} />}
    </Screen>
  );
}
