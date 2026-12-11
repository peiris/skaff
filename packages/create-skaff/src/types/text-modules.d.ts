declare module "*.txt" {
  const text: string;
  export default text;
}
declare module "*.md" {
  const text: string;
  export default text;
}
// A file path under `bun src/index.tsx`, the embedded bytes in the esbuild bundle (--loader:.png=binary).
declare module "*.png" {
  const image: string | Uint8Array;
  export default image;
}
