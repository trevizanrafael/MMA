import { PATHS } from '../../app/routes';
import { t } from '../../i18n/ptBR';
import { Logo } from '../../ui/Logo';
import { ArenaArt } from './ArenaArt';
import styles from './HomeScreen.module.css';

export function HomeScreen() {
  return (
    <main className={styles.home}>
      <ArenaArt className={styles.art} />
      <h1 className={styles.brand} tabIndex={-1}>
        <Logo className={styles.logo} />
      </h1>
      <nav className={styles.menu} aria-label={t.home.menu}>
        <a className={styles.career} href={PATHS.career} data-nav-start="">
          <span className={styles.careerTitle}>{t.home.career}</span>
          <span>{t.home.careerHint}</span>
        </a>
        <div className={styles.secondary}>
          <a href={PATHS.settings}>{t.home.settings}</a>
          <a href={PATHS.credits}>{t.home.credits}</a>
        </div>
      </nav>
    </main>
  );
}
