import { useState } from 'react';
import placeholder from '../../images/structure-placeholder.svg';
import { IMAGE_RETRY_DELAY_MS } from '../../utils/constants';

interface CompoundImageProps {
  src: string;
  title: string;
  size: number;
  className: string;
}

type ImageState = 'initial' | 'waiting' | 'retrying' | 'failed';

// Estructura 2D del compuesto. Si PubChem no entrega la imagen (por ejemplo,
// cuando limita las peticiones), se muestra un dibujo genérico y se reintenta
// una vez; si vuelve a fallar, el dibujo genérico se queda.
function CompoundImage({ src, title, size, className }: CompoundImageProps) {
  const [imageState, setImageState] = useState<ImageState>('initial');

  const handleError = (): void => {
    if (imageState === 'initial') {
      setImageState('waiting');
      setTimeout(() => setImageState('retrying'), IMAGE_RETRY_DELAY_MS);
    } else {
      setImageState('failed');
    }
  };

  const imageSources: Record<ImageState, string> = {
    initial: src,
    waiting: placeholder,
    retrying: src + '&retry=1',
    failed: placeholder,
  };

  return (
    <img
      className={className}
      src={imageSources[imageState]}
      alt={'Estructura química 2D de ' + title}
      width={size}
      height={size}
      loading="lazy"
      onError={
        imageState === 'initial' || imageState === 'retrying'
          ? handleError
          : undefined
      }
    />
  );
}

export default CompoundImage;
