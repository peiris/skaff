// Cut text to `width` cells with a trailing ellipsis; lanes are fixed-width so nothing may wrap.
export const clip = (text: string, width: number) => {
  const chars = [...text];
  return chars.length <= width ? text : `${chars.slice(0, Math.max(0, width - 1)).join("")}…`;
};
