import { useId, useState } from 'react';
import { formatRecord } from '../../domain/fighter/record';
import type { Catalog } from '../../domain/world/catalog';
import { formatPosition } from '../../i18n/format';
import { t } from '../../i18n/ptBR';
import { FighterPhoto } from '../photos/FighterPhoto';
import { ChoiceGroup } from '../../ui/ChoiceGroup';
import { StatePanel } from '../../ui/StatePanel';
import { divisionEntries, searchFighters, type RosterEntry } from './listFighters';
import styles from './RosterPicker.module.css';

export function RosterPicker({ catalog, onPick }: { catalog: Catalog; onPick: (entry: RosterEntry) => void }) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [orgId, setOrgId] = useState(catalog.organizations[0]?.id ?? '');
  const [divisionId, setDivisionId] = useState('lightweight');

  const divisions = catalog.divisions.filter((division) => division.orgId === orgId);
  const division = divisions.find(({ id }) => id === divisionId) ?? divisions[0];
  const isSearching = query.trim().length > 1;
  const listed = division ? divisionEntries(catalog, division) : [];
  const entries = isSearching ? searchFighters(catalog, query) : listed;
  const orgName = (id: string) => catalog.organizations.find((organization) => organization.id === id)?.name;

  return (
    <>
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
              <button type="button" className={styles.fighter} onClick={() => onPick(entry)}>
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
    </>
  );
}
