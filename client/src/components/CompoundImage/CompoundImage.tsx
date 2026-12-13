import { useState } from 'react';
import placeholder from '../../images/structure-placeholder.svg';
import { IMAGE_RETRY_DELAY_MS } from '../../utils/constants';

interface CompoundImageProps {
  src: string;
  title: string;
  size: number;
  className: string;
}

type ImageState = 'initial' | 'retrying' | 'failed';

// Estructura 2D del compuesto. Si PubChem no entrega la imagen (por ejemplo,
// cuando limita las peticiones), se reintenta una vez; si vuelve a fallar, se
// muestra un dibujo genérico en su lugar.
function CompoundImage({ src, title, size, className }: CompoundImageProps) {
  const [imageState, setImageState] = useState<ImageState>('initial');

  const handleError = (): void => {
    if (imageState === 'initial') {
      setTimeout(() => setImageState('retrying'), IMAGE_RETRY_DELAY_MS);
    } else {
      setImageState('failed');
    }
  };

  const imageSources: Record<ImageState, string> = {
    initial: src,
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
      onError={imageState === 'failed' ? undefined : handleError}
    />
  );
}

export default CompoundImage;
