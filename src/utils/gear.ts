export function formatInches(totalIn: number): string {
    const feet = Math.floor(totalIn / 12);
    const inches = totalIn % 12;
    return `${feet}'${inches}"`;
  }
  
  export function formatLengthRange([lo, hi]: [number, number]): string {
    return lo === hi
      ? formatInches(lo)
      : `${formatInches(lo)} – ${formatInches(hi)}`;
  }
  
  export function formatVolumeRange([lo, hi]: [number, number]): string {
    return `${Math.round(lo)} – ${Math.round(hi)} L`;
  }