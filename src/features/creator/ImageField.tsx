import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { creatorText as text } from '../../i18n/creator';
import { ACCEPTED_IMAGES, framePhoto, ImageError, INITIAL_FRAMING, openImage, shrinkLogo, type Framing, type ImageProblem } from '../../services/images/readImage';
import { Button } from '../../ui/Button';
import styles from './Creator.module.css';

interface FieldProps {
  label: string;
  hint: string;
  pickLabel: string;
  problem: ImageProblem | null;
  onFile: (file: File) => void;
  onRemove: (() => void) | null;
  children?: ReactNode;
}

function FileField({ label, hint, pickLabel, problem, onFile, onRemove, children }: FieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className={styles.field} role="group" aria-labelledby={id}>
      <p id={id} className={styles.label}>
        {label}
      </p>
      <p className={styles.hint}>{hint}</p>
      <div className={styles.row}>
        <Button onClick={() => input.current?.click()}>{pickLabel}</Button>
        {onRemove && <Button onClick={onRemove}>{text.removeImage}</Button>}
      </div>
      <input
        ref={input}
        type="file"
        hidden
        accept={ACCEPTED_IMAGES}
        aria-label={label}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (file) onFile(file);
        }}
      />
      {problem && <p role="alert">{text.images[problem]}</p>}
      {children}
    </div>
  );
}

const problemOf = (error: unknown): ImageProblem => (error instanceof ImageError ? error.problem : 'broken');
const AXES = [
  ['zoom', 1, 4],
  ['x', 0, 1],
  ['y', 0, 1],
] as const;

export function PhotoField({ photo, onChange }: { photo: string | null; onChange: (photo: string | null) => void }) {
  const id = useId();
  const [problem, setProblem] = useState<ImageProblem | null>(null);
  // Só existe logo depois de escolher o arquivo: o save guarda apenas o recorte final.
  const [source, setSource] = useState<ImageBitmap | null>(null);
  const [framing, setFraming] = useState(INITIAL_FRAMING);
  useEffect(() => () => source?.close(), [source]);

  const open = async (file: File) => {
    try {
      const bitmap = await openImage(file);
      onChange(framePhoto(bitmap, INITIAL_FRAMING));
      setFraming(INITIAL_FRAMING);
      setSource(bitmap);
      setProblem(null);
    } catch (error) {
      setProblem(problemOf(error));
    }
  };
  const reframe = (bitmap: ImageBitmap, next: Framing) => {
    setFraming(next);
    onChange(framePhoto(bitmap, next));
  };

  return (
    <FileField
      label={text.photo}
      hint={text.photoHint}
      pickLabel={photo ? text.changePhoto : text.pickPhoto}
      problem={problem}
      onFile={(file) => void open(file)}
      onRemove={
        photo
          ? () => {
              setSource(null);
              onChange(null);
            }
          : null
      }
    >
      {photo && source && (
        <div className={styles.framing}>
          {AXES.map(([axis, min, max]) => (
            <label key={axis} htmlFor={`${id}-${axis}`}>
              {text.framing[axis]}
              <input
                id={`${id}-${axis}`}
                type="range"
                min={min}
                max={max}
                step="0.01"
                value={framing[axis]}
                onChange={(event) => reframe(source, { ...framing, [axis]: event.target.valueAsNumber })}
              />
            </label>
          ))}
        </div>
      )}
    </FileField>
  );
}

export function LogoField({ logo, onChange }: { logo: string | null; onChange: (logo: string | null) => void }) {
  const [problem, setProblem] = useState<ImageProblem | null>(null);
  const open = async (file: File) => {
    try {
      const bitmap = await openImage(file);
      onChange(shrinkLogo(bitmap));
      bitmap.close();
      setProblem(null);
    } catch (error) {
      setProblem(problemOf(error));
    }
  };
  return (
    <FileField
      label={text.logo}
      hint={text.logoHint}
      pickLabel={logo ? text.changeLogo : text.pickLogo}
      problem={problem}
      onFile={(file) => void open(file)}
      onRemove={logo ? () => onChange(null) : null}
    />
  );
}
