/**
 * Leitura da arte enviada pelo admin. O protótipo guarda a imagem como data
 * URL no localStorage, então ela é reduzida antes de salvar · um PNG de 300 dpi
 * estoura a cota do navegador e o modelo sumiria sem aviso.
 */

/** Maior lado da arte guardada · suficiente pra prévia e pro posicionamento. */
const MAX_EDGE = 1800;
const QUALITY = 0.9;

export const ACCEPTED_ARTWORK = 'image/png,image/jpeg,image/webp';

export function isArtworkFile(file: File): boolean {
  return ACCEPTED_ARTWORK.split(',').includes(file.type);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Não foi possível abrir a imagem.'));
    image.src = src;
  });
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
    reader.readAsDataURL(file);
  });
}

export interface Artwork {
  url: string;
  /** Paisagem quando a arte é mais larga que alta. */
  orientation: 'landscape' | 'portrait';
}

export async function readArtwork(file: File): Promise<Artwork> {
  const original = await readAsDataUrl(file);
  const image = await loadImage(original);
  const orientation = image.width >= image.height ? 'landscape' : 'portrait';
  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
  if (scale === 1 && original.length < 1_500_000) return { url: original, orientation };

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d');
  if (!context) return { url: original, orientation };
  /* Fundo branco · arte com transparência viraria preta no JPEG. */
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { url: canvas.toDataURL('image/jpeg', QUALITY), orientation };
}
