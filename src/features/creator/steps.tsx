import { useEffect, useState } from 'react';
import { AGE, BASES } from '../../domain/athlete/profile';
import type { Division } from '../../domain/world/catalog';
import { creatorText as text } from '../../i18n/creator';
import { loadCountries, loadRegions, type Country, type Region } from '../../services/providers/placesProvider';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import styles from './Creator.module.css';
import type { StepProps } from './draft';
import { LogoField, PhotoField } from './ImageField';
import { SearchPicker } from './SearchPicker';
import { TextField } from './TextField';

export function IdentityStep({ draft, change }: StepProps) {
  return (
    <>
      <TextField label={text.firstName} value={draft.firstName} onChange={(firstName) => change({ firstName })} />
      <TextField label={text.lastName} value={draft.lastName} onChange={(lastName) => change({ lastName })} />
      <TextField label={text.nickname} value={draft.nickname} onChange={(nickname) => change({ nickname })} />
      <PhotoField photo={draft.photo} onChange={(photo) => change({ photo })} />
    </>
  );
}

/** Cada escolha abre a seguinte: país, estado e cidade. */
export function OriginStep({ draft, change }: StepProps) {
  const { country, region, city, hasNoRegions } = draft;
  const [countries, setCountries] = useState<Country[]>([]);
  const [loaded, setLoaded] = useState<{ code: string; regions: Region[] } | null>(null);
  const [isPicking, setIsPicking] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadCountries().then(setCountries, () => setFailed(true));
  }, []);
  useEffect(() => {
    let active = true;
    loadRegions(country.code).then(
      (regions) => {
        if (!active) return;
        setFailed(false);
        setLoaded({ code: country.code, regions });
        change({ hasNoRegions: regions.every(({ name }) => name === '') });
      },
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [country.code, change]);

  // Texto livre só vale depois que a lista chegou ou falhou, para não gravar um nome pela metade.
  const allowsFree = failed || loaded?.code === country.code;
  const regions = loaded?.code === country.code ? loaded.regions : [];
  const cities = regions.find(({ name }) => name === (hasNoRegions ? '' : region))?.cities ?? [];
  const pickCountry = (name: string | null) => {
    const next = countries.find((item) => item.name === name);
    setIsPicking(!next);
    if (next && next.code !== country.code) change({ country: next, region: null, city: null, hasNoRegions: false });
  };
  return (
    <>
      <SearchPicker label={text.country} options={countries.map(({ name }) => name)} value={isPicking ? null : country.name} onPick={pickCountry} />
      {failed && <p role="alert">{text.placesFailed}</p>}
      {!isPicking && !hasNoRegions && (
        <SearchPicker
          key={country.code}
          label={text.region}
          options={regions.flatMap(({ name }) => name || [])}
          value={region}
          onPick={(next) => change({ region: next, city: null })}
          allowsFree={allowsFree}
          isLoading={!allowsFree}
        />
      )}
      {!isPicking && (region || hasNoRegions) && (
        <SearchPicker key={`${country.code}-${region}`} label={text.city} options={cities} value={city} onPick={(next) => change({ city: next })} allowsFree={allowsFree} />
      )}
    </>
  );
}

const STANCES = (['right', 'left'] as const).map((value) => ({ value, label: text.stances[value] }));
const BASE_OPTIONS = BASES.map((value) => ({ value, label: text.bases[value] }));

export function FightStep({ draft, change, divisions }: StepProps & { divisions: readonly Division[] }) {
  const { age } = draft;
  return (
    <>
      <ChoiceGroup
        label={text.division}
        options={divisions.map(({ id, name }) => ({ value: id, label: name }))}
        value={draft.divisionId}
        onChange={(divisionId) => change({ divisionId })}
      />
      <div className={styles.age} role="group" aria-label={text.age}>
        <p className={styles.label}>{text.age}</p>
        <button type="button" aria-label="Menos um ano" disabled={age <= AGE.min} onClick={() => change({ age: age - 1 })}>
          −
        </button>
        <output>{age} anos</output>
        <button type="button" aria-label="Mais um ano" disabled={age >= AGE.max} onClick={() => change({ age: age + 1 })}>
          +
        </button>
      </div>
      <ChoiceGroup label={text.stance} options={STANCES} value={draft.stance} onChange={(stance) => change({ stance })} />
      <ChoiceGroup label={text.base} hint={text.baseHint} options={BASE_OPTIONS} value={draft.base} onChange={(base) => change({ base })} />
    </>
  );
}

export function GymStep({ draft, change }: StepProps) {
  return (
    <>
      <TextField label={text.gym} value={draft.gymName} onChange={(gymName) => change({ gymName })} />
      <LogoField logo={draft.gymLogo} onChange={(gymLogo) => change({ gymLogo })} />
      {draft.gymLogo && !draft.gymName.trim() && <p className={styles.hint}>{text.noGym}</p>}
    </>
  );
}
