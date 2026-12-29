import { useId } from 'react';
import { MAX_NAME } from '../../domain/athlete/profile';
import styles from './Creator.module.css';

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function TextField({ label, value, onChange }: TextFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="text" autoComplete="off" maxLength={MAX_NAME} value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
