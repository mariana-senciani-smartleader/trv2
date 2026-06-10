import { useState, useCallback } from 'react';
import { Camera, RefreshCw, Upload } from 'lucide-react';
import { StepFrame } from '../player/StepFrame';
import { useCamera } from '../hooks/useCamera';
import type { OnboardingStepProps } from '../types';
import styles from './your-photo.module.css';

interface PhotoValue {
  dataUrl: string;
  source: 'camera' | 'upload';
  capturedAt: string;
}

export default function YourPhotoStep(props: OnboardingStepProps<PhotoValue>) {
  const [photo, setPhoto] = useState<PhotoValue | null>(props.value ?? null);
  const { videoRef, ready, error, start, stop, capture } = useCamera();

  const handleCapture = useCallback(() => {
    const dataUrl = capture();
    if (!dataUrl) return;
    const newPhoto: PhotoValue = {
      dataUrl,
      source: 'camera',
      capturedAt: new Date().toISOString(),
    };
    setPhoto(newPhoto);
    props.onChange(newPhoto);
    stop();
  }, [capture, stop, props]);

  const handleRetake = useCallback(async () => {
    setPhoto(null);
    await start();
  }, [start]);

  const handleFile = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        if (typeof dataUrl !== 'string') return;
        const newPhoto: PhotoValue = {
          dataUrl,
          source: 'upload',
          capturedAt: new Date().toISOString(),
        };
        setPhoto(newPhoto);
        props.onChange(newPhoto);
      };
      reader.readAsDataURL(file);
    },
    [props],
  );

  const showCamera = !photo && ready;
  const showStartButton = !photo && !ready && !error;

  return (
    <StepFrame
      stepNumber={2}
      totalSteps={13}
      title={props.content.title}
      body={props.content.body}
      onContinue={() => props.onComplete(photo ?? undefined)}
      continueDisabled={!photo}
      continueLabel={photo ? 'Continuar' : 'Tire ou envie uma foto'}
      hint="Sua foto fica visível pra colegas no seu perfil"
    >
      <div className={styles.captureArea}>
        <div className={styles.cameraFrame}>
          {photo && (
            <img src={photo.dataUrl} alt="Sua foto" className={styles.preview} />
          )}
          {!photo && showCamera && (
            <video
              ref={videoRef}
              className={styles.video}
              playsInline
              muted
              aria-label="Pré-visualização da câmera"
            />
          )}
          {!photo && !showCamera && (
            <div className={styles.placeholder}>
              <Camera size={40} strokeWidth={1.5} />
              <span>
                {error
                  ? 'Sem acesso à câmera · você pode enviar uma foto do dispositivo'
                  : 'Toque em "Abrir câmera" ou envie uma foto'}
              </span>
            </div>
          )}
        </div>

        {error && (
          <div className={styles.errorBox} role="alert">
            Câmera indisponível · {error}
          </div>
        )}

        <div className={styles.controls}>
          {showStartButton && (
            <button
              type="button"
              className={`${styles.btn} ${styles.btnAccent}`}
              onClick={() => void start()}
            >
              <Camera size={16} strokeWidth={2} />
              Abrir câmera
            </button>
          )}
          {showCamera && (
            <button
              type="button"
              className={`${styles.btn} ${styles.btnAccent}`}
              onClick={handleCapture}
            >
              <Camera size={16} strokeWidth={2} />
              Tirar foto
            </button>
          )}
          {photo && (
            <button type="button" className={styles.btn} onClick={() => void handleRetake()}>
              <RefreshCw size={16} strokeWidth={2} />
              Refazer
            </button>
          )}

          <label className={styles.fileLabel}>
            <Upload size={16} strokeWidth={2} />
            {photo ? 'Trocar arquivo' : 'Enviar foto'}
            <input
              type="file"
              accept="image/*"
              capture="user"
              className={styles.fileInput}
              onChange={handleFile}
              aria-label="Enviar foto do dispositivo"
            />
          </label>
        </div>
      </div>
    </StepFrame>
  );
}
