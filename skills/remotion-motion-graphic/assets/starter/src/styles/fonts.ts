import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const font = (family: string, file: string, weight: string) =>
  loadFont({family, url: staticFile(`fonts/${file}`), weight});

font('Inter', 'inter-500-normal.woff2', '500');
font('Inter', 'inter-600-normal.woff2', '600');
font('Inter', 'inter-700-normal.woff2', '700');
font('Inter Tight', 'inter-tight-latin-700-normal.woff2', '700');
font('Inter Tight', 'inter-tight-latin-800-normal.woff2', '800');
font('Poppins', 'poppins-latin-400-normal.woff2', '400');
font('Poppins', 'poppins-latin-500-normal.woff2', '500');
font('Poppins', 'poppins-latin-600-normal.woff2', '600');
font('JetBrains Mono', 'jetbrains-mono-latin-500-normal.woff2', '500');
font('Pixelify Sans', 'PixelifySans-700-normal.woff2', '700');

export const FONT = {
  inter: 'Inter, sans-serif',
  interTight: "'Inter Tight', Inter, sans-serif",
  poppins: 'Poppins, sans-serif',
  mono: "'JetBrains Mono', monospace",
  pixel: "'Pixelify Sans', monospace",
};
