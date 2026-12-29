import { useId, useState } from 'react';
import { formatRecord } from '../../domain/fighter/record';
import type { Catalog } from '../../domain/world/catalog';
import { formatPosition, splitName } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { FighterPhoto } from '../photos/FighterPhoto';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import { StatePanel } from '../../ui/StatePanel';
import { divisionEntries, searchFighters, type RosterEntry } from './listFighters';
import styles from './RosterPicker.module.css';

/** Quem está sob o cursor aparece grande, como numa tela de seleção. */
function Spotlight({ entry }: { entry: RosterEntry }) {
  const { fighter, position, division } = entry;
  const { first, last } = splitName(fighter.name);
  return (
    <div className={styles.spotlight} aria-hidden="true">
      <FighterPhoto key={fighter.id} id={fighter.id} className={styles.portrait} />
      <div className={styles.bio}>
        <p>{first}</p>
        <p className={styles.last}>{last}</p>
        <p>
          {[position !== null && formatPosition(position), division.name, formatRecord(fighter.record)]
            .filter(Boolean)
            .join(', ')}
        </p>
      </div>
      <p className={styles.rating}>
        {fighter.ovr} <span>OVR</span>
      </p>
    </div>
  );
}

export function RosterPicker({ catalog, onPick }: { catalog: Catalog; onPick: (entry: RosterEntry) => void }) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [orgId, setOrgId] = useState(catalog.organizations[0]?.id ?? '');
  const [featured, setFeatured] = useState<RosterEntry | null>(null);
  const [divisionId, setDivisionId] = useState('lightweight');

  const divisions = catalog.divisions.filter((division) => division.orgId === orgId);
  const division = divisions.find(({ id }) => id === divisionId) ?? divisions[0];
  const isSearching = query.trim().length > 1;
  const listed = division ? divisionEntries(catalog, division) : [];
  const entries = isSearching ? searchFighters(catalog, query) : listed;
  const spotlit = entries.find(({ fighter }) => fighter.id === featured?.fighter.id) ?? entries[0];
  const orgName = (id: string) => catalog.organizations.find((organization) => organization.id === id)?.name;

  return (
    <div className={styles.layout}>
      {spotlit && <Spotlight entry={spotlit} />}
      <div className={styles.browser}>
      <div className={styles.search}>
        <label htmlFor={searchId}>{t.roster.search}</label>
        <input
          id={searchId}
          type="search"
          autoComplete="off"
          value={query}
          aria-describedby={`${searchId}-hint`}
          onChange={(event) => setQuery(event.target.value)}
        />
        <p id={`${searchId}-hint`}>{t.roster.searchHint}</p>
      </div>
      {!isSearching && (
        <>
          <ChoiceGroup
            label={t.roster.organization}
            options={catalog.organizations.map(({ id, name }) => ({ value: id, label: name }))}
            value={orgId}
            onChange={setOrgId}
          />
          <ChoiceGroup
            label={t.roster.division}
            options={divisions.map(({ id, name }) => ({ value: id, label: name }))}
            value={division?.id ?? ''}
            onChange={setDivisionId}
          />
        </>
      )}
      {entries.length === 0 && (
        <StatePanel kind="empty" title={t.roster.noMatches}>
          {t.roster.noMatchesText}
        </StatePanel>
      )}
      <ul className={styles.list}>
        {entries.map((entry) => {
          const { fighter, position } = entry;
          const place = isSearching ? `${orgName(entry.division.orgId)}, ${entry.division.name.toLowerCase()}` : null;
          return (
            <li key={`${entry.division.id}-${fighter.id}`}>
              <button
                type="button"
                className={styles.fighter}
                onClick={() => onPick(entry)}
                onFocus={() => setFeatured(entry)}
                onPointerEnter={() => setFeatured(entry)}
              >
                <FighterPhoto id={fighter.id} className={styles.photo} />
                <span className={styles.identity}>
                  <strong>
                    {position !== null && <span className={styles.position}>{formatPosition(position)} </span>}
                    {fighter.name}
                  </strong>
                  <span>{[place, fighter.country, formatRecord(fighter.record)].filter(Boolean).join(', ')}</span>
                </span>
                <span className={styles.ovr}>
                  OVR <strong>{fighter.ovr}</strong>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      </div>
    </div>
  );
}
