// The people and props in the comics.
import { art } from "../lib/pixels.mjs";

const HAIR = {
  short: `
    ...HHHHHHHH...
    ..HHHHHHHHHH..
    .HHHHHHHHHHHH.
    .HHHHHHHHHHHH.
    .HHSSHHSSSSHH.`,
  long: `
    ...HHHHHHHH...
    ..HHHHHHHHHH..
    .HHHHHHHHHHHH.
    HHHHHHHHHHHHHH
    HHHSSSSSSSHHHH`,
  bun: `
    .....HHHH.....
    ....HHHHHH....
    ...HHHHHHHH...
    .HHHHHHHHHHHH.
    .HHHSSSSSSHHH.`,
  cap: `
    ....CCCCCC....
    ..CCCCCCCCCC..
    .CCCCCCCCCCCC.
    .CcccccccccccC
    .HSSSSSSSSSSH.`,
  helmet: `
    ....WWWWWW....
    ..WWWWWWWWWW..
    .WWWWWWWWWWWW.
    .WWWWWWWWWWWW.
    WWWWWWWWWWWWWW`,
};
const FACE = {
  smile: [".SSSSSSSSSSSS.", ".SSESSSSSSESS.", ".SSESSSSSSESS.", ".SPPSMSSMSPPS.", "..SSSSMMSSSS.."],
  worry: [".SEESSSSSSEES.", ".SSESSSSSSESS.", ".SSESSSSSSESS.", ".SSSSSMMSSSSS.", "..SSSMSSMSSS.."],
  shout: [".SEESSSSSSEES.", ".SSESSSSSSESS.", ".SSSSSMMSSSSS.", ".SPPSMMMMSPPS.", "..SSSSMMSSSS.."],
};
const BODY = {
  down: ["....SSSSSS....", "..TTTTTTTTTT..", ".TTTTTTTTTTTT.", ".TtTTTTTTTTtT.", ".TtTTTTTTTTtT.", ".StTTTTTTTTtS.", ".StTTTTTTTTtS."],
  up: ["S...SSSSSS...S", "SS.TTTTTTTT.SS", "TTTTTTTTTTTTTT", ".TTTTTTTTTTTT.", "...TTTTTTTT...", "...TTTTTTTT...", "...tTTTTTTt..."],
  head: ["TS..SSSSSS..ST", "TTTTTTTTTTTTTT", ".TTTTTTTTTTTT.", "...TTTTTTTT...", "...TTTTTTTT...", "...TTTTTTTT...", "...tTTTTTTt..."],
};
const LEGS = ["...JJJJJJJJ...", "...JJJJJJJJ...", "...JJJ..JJJ...", "...JJJ..JJJ...", "...KKK..KKK..."];

/** A person facing us, 14 x 22 (17 without legs). Returns { rows, colours }. */
export function person({ hair = "#1b1330", style = "short", skin = "#e3a77c", shirt = "#4f8fe6", shade = "#3a6cb5", mood = "smile", arms = "down", legs = true, cap = shirt }) {
  return {
    rows: [...art(HAIR[style]), ...FACE[mood], ...BODY[arms], ...(legs ? LEGS : [])],
    colours: { H: hair, S: skin, T: shirt, t: shade, E: "#1a1220", M: "#8a3b3b", P: "#f0a08c", J: "#2b3566", K: "#141a3a", C: cap, c: shade, W: "#ffffff" },
  };
}

export const ENVELOPE = art(`
  RWBWRWBWRWBWRWB
  WwWWWWWWWWWWWwW
  BWwWWWWWWWWWwWR
  WWWwWWWWWWWwWWW
  RWWWwWWWWWwWWWB
  WWWWWwWWWwWWWWW
  BWWWWWwwwWWWWWR
  WWWWWWWWWWWWWWW
  RWBWRWBWRWBWRWB
`);
export const POST = { W: "#fffaf0", w: "#c9b99a", R: "#ff5d6c", B: "#4f8fe6" };

export const MIRRORS = art(`
  .....WWWWWWWWWWWWWWWW
  ....WLbLbLbLbLbLbLbW.
  ....WbLbLbLbLbLbLbLW.
  ...WLbLbLbLbLbLbLbW..
  ...WbLbLbLbLbLbLbLW..
  ..WLbLbLbLbLbLbLbW...
  ..WWWWWWWWWWWWWWWW...
  ...g......g.....g....
  ..GGGGGGGGGGGGGGGG...
`);

export const CAR = art(`
  .................RRRBBB..................
  .................rrrbbb..................
  ............WWWWWWWWWWWWWWWW.............
  ..........WWGGGGGGGWGGGGGGGWW............
  .........WGGGGGGGGGWGGGGGGGGWW...........
  ........WGGGGGGGGGGWGGGGGGGGGWW..........
  .....WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW....
  ..WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW..
  .YWWNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNWWr.
  .YWWNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNWWr.
  .WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.
  .ssssKKKKKsssssssssssssssssssKKKKKsssss..
  ....KKKKKKK.................KKKKKKK......
  ....KKgggKK.................KKgggKK......
  ....KKgggKK.................KKgggKK......
  ....KKKKKKK.................KKKKKKK......
  .....KKKKK...................KKKKK.......
`);

export const HANDSET = art(`
  XXXXXXX
  XsssssX
  XsRsRsX
  XssRssX
  XsRsRsX
  XsssssX
  XsssssX
  XXXXXXX
  XXXoXXX
  XXXXXXX
`);

/** Just Kuro's head, for when he only looks in: 13 x 10. */
export const KURO_HEAD = art(`
  .kk.......kk.
  .kwk.....kwk.
  .kwwk...kwwk.
  .kkkkkkkkkkk.
  kkkkkkkkkkkkk
  kkklkkkkklkkk
  kkklkkkkklkkk
  kkkkkkwkkkkkk
  .kkkwwwwwkkk.
  ...kkkkkkk...
`);
export const KURO = { k: "#0a0a12", w: "#ffffff", l: "#ffd23a" };

export const CAP = art(`
  .....NNNNNNN.....
  ...NNNNNNNNNNN...
  ..NNNNNNYNNNNNNN.
  .NNNNNNYYYNNNNNNN
  ..nnnnnnYnnnnnnn.
  ...KKKKKKKKKKKK..
  ....HKKKKKKKKK...
`);
