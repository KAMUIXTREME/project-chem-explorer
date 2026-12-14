// Copia .env.example como .env en client y server si todavía no existe,
// para que `npm run dev` funcione nada más instalar las dependencias.
import { copyFileSync, existsSync } from 'node:fs';

for (const folder of ['client', 'server']) {
  const example = folder + '/.env.example';
  const target = folder + '/.env';

  if (existsSync(example) && !existsSync(target)) {
    copyFileSync(example, target);
    console.log('Creado ' + target + ' a partir de ' + example);
  }
}
