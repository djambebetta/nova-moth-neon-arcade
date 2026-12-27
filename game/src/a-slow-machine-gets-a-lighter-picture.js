// The rules always run at 60 steps a second; only the picture gives way. If frames keep arriving
// late, it is drawn with fewer pixels, then with fewer still and no bloom. It never goes back up in
// one visit, so the picture does not flicker between two looks.
export const LOOKS = [{ pixels: 1, bloom: true }, { pixels: 0.7, bloom: true }, { pixels: 0.5, bloom: false }];
const LATE = 0.024;
const WATCH = 40;

export function createFrameWatch() {
  let level = 0;
  let frames = 0;
  let spent = 0;
  return function lookFor(passed) {
    frames += 1;
    spent += passed;
    if (frames === WATCH) {
      if (spent / frames > LATE && level < LOOKS.length - 1) level += 1;
      frames = 0;
      spent = 0;
    }
    return LOOKS[level];
  };
}
