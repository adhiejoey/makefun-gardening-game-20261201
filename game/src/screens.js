// The screen state machine: title, how-to, briefing, play, pause, day-end,
// festival ending and the neglected-garden loss. One string, no scattered booleans.
export const SCREEN_TITLE = 'title';
export const SCREEN_HOWTO = 'howto';
export const SCREEN_BRIEFING = 'briefing';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_DAYEND = 'dayend';
export const SCREEN_FESTIVAL = 'festival';
export const SCREEN_LOST = 'lost';

export function createScreens() {
  let screen = SCREEN_TITLE;
  function set(next) { screen = next; }
  function get() { return screen; }
  function isPlay() { return screen === SCREEN_PLAY; }
  return { set, get, isPlay };
}
