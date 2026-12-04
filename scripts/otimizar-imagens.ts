// Converte PNG em WebP com o Chromium do Playwright (já instalado para o UI Lab; sem dependência nova).
// Tarefa harness-peso-carga: os PNGs de public/img/shinobi/ pesavam 15 MB.
//
// Uso: `npx tsx scripts/otimizar-imagens.ts [--qualidade=0.9] [--aplicar] <arquivo.png>...`
// Sem `--aplicar`, só mostra a tabela (tamanho antes e depois). Com `--aplicar`, grava o .webp ao lado e apaga o .png
// das imagens que ficaram ao menos 25% menores; as referências no código mudam à mão, no mesmo commit.
// A transparência fica (WebP com alfa). O texto e a conferência visual ficam com quem roda: fotos do UI Lab.
import { chromium } from 'playwright';
import { readFileSync, unlinkSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const aplicar = args.includes('--aplicar');
const qualidade = Number(args.find((a) => a.startsWith('--qualidade='))?.split('=')[1] ?? 0.9);
const arquivos = args.filter((a) => !a.startsWith('--') && a.endsWith('.png'));
if (!arquivos.length) {
  console.error('Uso: npx tsx scripts/otimizar-imagens.ts [--qualidade=0.9] [--aplicar] <arquivo.png>...');
  process.exit(1);
}

const browser = await chromium.launch();
const page = await browser.newPage();
const kb = (n: number) => `${Math.round(n / 1024)} KB`;
let antes = 0;
let depois = 0;
for (const arquivo of arquivos) {
  const png = readFileSync(arquivo);
  const webp: string = await page.evaluate(
    async ({ src, q }) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d')!.drawImage(img, 0, 0);
      const blob: Blob = await new Promise((ok) => canvas.toBlob((b) => ok(b!), 'image/webp', q));
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = '';
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      return btoa(bin);
    },
    { src: `data:image/png;base64,${png.toString('base64')}`, q: qualidade },
  );
  const saida = Buffer.from(webp, 'base64');
  const vale = saida.length <= png.length * 0.75;
  antes += png.length;
  depois += vale ? saida.length : png.length;
  console.log(`${vale ? 'converte' : 'mantém  '}  ${arquivo}  ${kb(png.length)} -> ${kb(saida.length)}`);
  if (aplicar && vale) {
    writeFileSync(arquivo.replace(/\.png$/, '.webp'), saida);
    unlinkSync(arquivo);
  }
}
await browser.close();
console.log(`total: ${kb(antes)} -> ${kb(depois)}${aplicar ? '' : ' (simulação; --aplicar grava)'}`);

