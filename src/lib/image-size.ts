import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { imageMetadata } from "astro/assets/utils";

const ROOT = "public/assets/img";
const IMAGE = /\.(png|jpe?g|webp|gif)$/i;

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return IMAGE.test(name) ? [relative(ROOT, full).replaceAll("\\", "/")] : [];
  });

const files = walk(ROOT);
const sizes = new Map(
  await Promise.all(
    files.map(async (file) => {
      const { width, height } = await imageMetadata(readFileSync(`${ROOT}/${file}`), file);
      return [file, { width, height }] as const;
    }),
  ),
);

export const imageSize = (file: string) => {
  const size = sizes.get(file);
  if (!size) throw new Error(`${ROOT}/${file} not found`);
  return size;
};
