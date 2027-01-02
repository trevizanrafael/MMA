import { useState } from 'react';
import { getDivision, getFighter, isFictionalOrg, orgNameOf, ownDivision, totalRecord, type Career } from '../../domain/career/career';
import { positionOf } from '../../domain/career/ladder';
import type { Offer } from '../../domain/contracts/contract';
import { entryPosition, refuseOffer, signOffer, waitForOffers } from '../../domain/contracts/offers';
import { formatRecord } from '../../domain/fighter/record';
import { contractText as text, countFights } from '../../i18n/contracts';
import { formatPosition, splitName } from '../../i18n/format';
import { playSound } from '../../services/audio/arenaAudio';
import { Button } from '../../ui/Button';
import type { UpdateCareer } from '../career/CareerScreen';
import { FighterPhoto } from '../photos/FighterPhoto';
import styles from './Negotiation.module.css';

interface OfferCardProps {
  career: Career;
  offer: Offer;
  isBest: boolean;
  onSign: () => void;
  onRefuse: () => void;
}

/** A proposta como um cartaz da liga, com o campeão da categoria esperando no fundo. */
function OfferCard({ career, offer, isBest, onSign, onRefuse }: OfferCardProps) {
  const { orgId, kind, fights } = offer;
  const { ladder } = getDivision(career, orgId, career.divisionId);
  const isOwn = orgId === career.orgId;
  const position = isOwn ? positionOf(ladder, career.athleteId) : entryPosition(career, orgId);
  const bossId = ladder.championId === career.athleteId ? null : (ladder.championId ?? ladder.order[0] ?? null);
  const name = orgNameOf(career, orgId);
  return (
    <li className={`${styles.offer} ${isBest ? styles.best : ''}`}>
      {bossId && <FighterPhoto id={bossId} className={styles.boss} mirrored />}
      <div className={styles.text}>
        <p className={styles.kind}>{text.kinds[kind]}</p>
        <h3 className={styles.league}>{name}</h3>
        <p>{text.pitch[kind]}</p>
        <dl className={styles.terms}>
          <div>
            <dt>Contrato</dt>
            <dd>{countFights(fights)}</dd>
          </div>
          <div>
            <dt>{isOwn ? 'Posição' : 'Entra em'}</dt>
            <dd>{position === null ? '' : formatPosition(position)}</dd>
          </div>
          {bossId && (
            <div>
              <dt>{ladder.championId ? 'Campeão' : 'Primeiro'}</dt>
              <dd>{splitName(getFighter(career, bossId).name).last}</dd>
            </div>
          )}
        </dl>
        {isFictionalOrg(career, orgId) && <p className={styles.soft}>Liga fictícia</p>}
        <div className={styles.actions} data-nav-main={isBest ? '' : undefined}>
          <Button variant={isBest ? 'primary' : 'secondary'} onClick={onSign}>
            {`${text.sign} com ${name}`}
          </Button>
          <Button onClick={onRefuse}>{text.refuse}</Button>
        </div>
      </div>
    </li>
  );
}

/** Fim de contrato: o atleta de um lado, as propostas do outro. */
export function Negotiation({ career, update }: { career: Career; update: UpdateCareer }) {
  const [isBusy, setIsBusy] = useState(false);
  const athlete = getFighter(career, career.athleteId);
  const { first, last } = splitName(athlete.name);
  const run = (change: (current: Career) => Career, isSigning = false) => {
    if (isBusy) return;
    setIsBusy(true);
    if (isSigning) playSound('boom');
    void update(change).finally(() => setIsBusy(false));
  };
  const invited = career.offers.find(({ kind }) => kind === 'invite') ?? career.offers[0];
  const offers = invited ? [invited, ...career.offers.filter((offer) => offer !== invited)] : [];
  return (
    <section className={styles.table} aria-labelledby="negotiation-title">
      <div className={styles.athlete}>
        <FighterPhoto id={athlete.id} className={styles.photo} />
        <p className={styles.name}>
          <span>{first}</span> <strong>{last}</strong>
          <span className={styles.record}>
            {formatRecord(totalRecord(athlete))}, OVR {athlete.ovr}
          </span>
        </p>
      </div>
      <div className={styles.offers}>
        <p className={styles.over}>
          {text.over}: {orgNameOf(career, career.orgId)}, {ownDivision(career).name.toLowerCase()}
        </p>
        <h2 id="negotiation-title" className={styles.title}>
          {offers.length > 0 ? text.title : text.none}
        </h2>
        <ol className={styles.list}>
          {offers.map((offer) => (
            <OfferCard
              key={offer.orgId}
              career={career}
              offer={offer}
              isBest={offer === invited}
              onSign={() => run((current) => signOffer(current, offer.orgId), true)}
              onRefuse={() => run((current) => refuseOffer(current, offer.orgId))}
            />
          ))}
        </ol>
        <div className={styles.wait} data-nav-main={offers.length === 0 ? '' : undefined}>
          <Button onClick={() => run(waitForOffers)}>{text.wait}</Button>
          <p>{offers.length > 0 ? text.waitText : text.noneText}</p>
        </div>
      </div>
    </section>
  );
}
