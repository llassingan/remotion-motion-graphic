import {z} from 'zod';
import {STYLE_IDS} from './types';

export const sceneSchema = z.object({
  style: z.enum(STYLE_IDS),
  lines: z.array(z.string()),
  durationSeconds: z.number(),
  label: z.string(),
  values: z.array(z.number()),
  labels: z.array(z.string()),
  final: z.number(),
  prefix: z.string(),
  suffix: z.string(),
  decimals: z.number(),
  dark: z.boolean(),
  steps: z.number(),
  depth: z.number(),
  seed: z.number(),
  light: z.boolean(),
  tag: z.string(),
  destination: z.string(),
  minutes: z.number(),
  distance: z.number(),
  unit: z.string(),
  accent: z.string(),
  title: z.string(),
  subtitle: z.string(),
  breakdownLabels: z.array(z.tuple([z.string(), z.string()])),
  sign: z.string(),
  prev: z.string(),
  next: z.string(),
  snow: z.boolean(),
  // Optional generic style controls — older props files without them stay valid.
  palette: z.string().optional(),
  subject: z.string().optional(),
  vehicle: z.string().optional(),
  background: z.string().optional(),
  foreground: z.string().optional(),
  bodies: z
    .array(
      z.object({
        label: z.string(),
        size: z.number(),
        colors: z.array(z.string()),
        labelColor: z.string().optional(),
        bands: z.boolean().optional(),
        rings: z.boolean().optional(),
      }),
    )
    .optional(),
  routePoints: z.array(z.tuple([z.number(), z.number()])).optional(),
  mapLabels: z
    .array(z.object({text: z.string(), x: z.number(), z: z.number(), at: z.number().optional()}))
    .optional(),
  layerColors: z.array(z.string()).optional(),
});
