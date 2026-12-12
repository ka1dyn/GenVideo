import {continueRender, delayRender, staticFile} from 'remotion';

const FONTS: [string, string, string][] = [
  ['Pretendard', 'fonts/Pretendard-Bold.otf', '700'],
  ['Pretendard', 'fonts/Pretendard-ExtraBold.otf', '800'],
  ['Pretendard', 'fonts/Pretendard-Black.otf', '900'],
  ['BebasNeue', 'fonts/BebasNeue.woff2', '400'],
  ['Anton', 'fonts/Anton.woff2', '400'],
  ['SpecialElite', 'fonts/SpecialElite.woff2', '400'],
];

let started = false;

/** Loads all fonts once per browser tab and holds rendering until they are ready. */
export const ensureFonts = () => {
  if (started || typeof document === 'undefined') return;
  started = true;
  const handle = delayRender('Loading fonts');
  Promise.all(
    FONTS.map(([family, url, weight]) =>
      new FontFace(family, `url(${staticFile(url)})`, {weight}).load().then((f) => {
        (document.fonts as unknown as {add: (f: FontFace) => void}).add(f);
      }),
    ),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
};
