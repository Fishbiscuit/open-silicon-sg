// The bits are segments A–G from the top clockwise, then the centre bar.
// The shift exercise models the outer six cells with inversion and divider off.
export function displayState(kind, inputs, register) {
  if (kind === "shift") return { mask: register, value: register.toString(2).padStart(6, "0") };
  const value = inputs.reduce((total, weight) => total + weight, 0);
  const segments = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
  return { mask: segments[value] ?? 0, value };
}

export function clockEdge(register, bit) {
  return ((register << 1) | Number(bit)) & 63;
}
