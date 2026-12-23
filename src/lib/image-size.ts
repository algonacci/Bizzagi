import { readFileSync, readdirSync } from "node:fs";
import { imageMetadata } from "astro/assets/utils";

const ROOT = "public/assets/img";
const files = ["portfolio", "team"].flatMap((dir) => readdirSync(`${ROOT}/${dir}`).filter((name) => name.endsWith(".webp")).map((name) => `${dir}/${name}`));
const sizes = new Map(
  await Promise.all(files.map(async (file) => {
    const { width, height } = await imageMetadata(readFileSync(`${ROOT}/${file}`), file);
    return [file, { width, height }] as const;
  })),
);

export const imageSize = (file: string) => {
  const size = sizes.get(file);
  if (!size) throw new Error(`${ROOT}/${file} not found`);
  return size;
};
