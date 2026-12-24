/** Address of a file in /public, wherever the site is hosted. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
export const srcSet = (name: string, widths: readonly number[]) =>
  widths.map((w) => `${asset(`/img/${name}-${w}.webp`)} ${w}w`).join(", ");
export const largest = (name: string, widths: readonly number[]) => asset(`/img/${name}-${widths[widths.length - 1]}.webp`);
