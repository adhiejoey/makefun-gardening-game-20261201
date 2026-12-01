// The year in Nenek's Garden: 4 seasons x 7 days, a calendar the player
// can read at a glance, and weather that changes what the soil does.
import { createConfig } from './config.js';

export function createSeasons(config) {
  const state = { day: 1, weather: 'sunny', weatherDay: 1 };
  function seasonOf(day) {
    const index = Math.min(3, Math.floor((day - 1) / config.daysPerSeason));
    return config.seasonNames[index];
  }
  function seasonDay(day) {
    return ((day - 1) % config.daysPerSeason) + 1;
  }
  // Deterministic weather from the day number: same day, same sky, every run.
  function weatherFor(day) {
    const roll = (day * 2654435761) % 100;
    if (roll < 45) return 'sunny';
    if (roll < 65) return 'rain';
    if (roll < 85) return 'cloudy';
    return 'windy';
  }
  function setDay(day) {
    state.day = day;
    state.weather = weatherFor(day);
    state.weatherDay = day;
  }
  function season() { return seasonOf(state.day); }
  function label() { return config.seasonLabels[season()]; }
  function isFestivalDay() { return state.day > config.totalDays; }
  return { state, seasonOf, seasonDay, weatherFor, setDay, season, label, isFestivalDay };
}
