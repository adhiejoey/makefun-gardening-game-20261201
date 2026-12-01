// Every tuning number for Nenek's Garden lives here and nowhere else.
// A balance change is a one-line edit in this file.
export function createConfig() {
  return {
    canvasWidth: 1280,
    canvasHeight: 720,
    step: 1 / 60,
    daysPerSeason: 7,
    totalDays: 28,
    festivalTarget: 350,
    startCoins: 40,
    startSeeds: { tomato: 3, carrot: 3, pumpkin: 2, strawberry: 2, sunflower: 2, corn: 2 },
    seedCost: { tomato: 4, carrot: 3, pumpkin: 6, strawberry: 5, sunflower: 3, corn: 5 },
    waterPerClick: 45,
    moistureDecay: 28,
    rainMoisture: 45,
    dryWitherDays: 2,
    beeBoost: 0.35,
    // One locked poster palette per season: the WOW is that the whole
    // garden visibly changes colour and light as the year turns.
    palettes: {
      spring: { sky: '#bfe8c9', sky2: '#eaf7d8', grass: '#7ec850', soil: '#8a5a33', soilDark: '#6e4525', bed: '#a9743f', leaf: '#3f9e3f', accent: '#ff7fa5', sun: '#ffd94d', ink: '#22301f', panel: '#fff8e7', panelInk: '#22301f' },
      summer: { sky: '#ffe9a8', sky2: '#fff6cf', grass: '#e8b93c', soil: '#9c6a35', soilDark: '#7c5226', bed: '#b57e42', leaf: '#2f8f2f', accent: '#ff5a3c', sun: '#ffb52e', ink: '#33241a', panel: '#fff3d6', panelInk: '#33241a' },
      autumn: { sky: '#f7c98b', sky2: '#fbe3b8', grass: '#d98a2b', soil: '#7d4a26', soilDark: '#5f3719', bed: '#96602f', leaf: '#c85a1e', accent: '#e23c1e', sun: '#ff8a3c', ink: '#2e1d12', panel: '#ffedd2', panelInk: '#2e1d12' },
      winter: { sky: '#cfe4f7', sky2: '#eef6ff', grass: '#e8f1f8', soil: '#6b4a30', soilDark: '#543824', bed: '#8a6a4a', leaf: '#4a7d8c', accent: '#5aa8e0', sun: '#fff3b0', ink: '#1d2b3a', panel: '#eef6ff', panelInk: '#1d2b3a' },
    },
    seasonNames: ['spring', 'summer', 'autumn', 'winter'],
    seasonLabels: { spring: 'SPRING', summer: 'SUMMER', autumn: 'AUTUMN', winter: 'WINTER' },
    // The star crop of each season pays double at the Harvest Festival.
    starCrop: { spring: 'strawberry', summer: 'sunflower', autumn: 'pumpkin', winter: 'carrot' },
    weatherKinds: ['sunny', 'rain', 'cloudy', 'windy'],
    weatherLabel: { sunny: 'Sunny', rain: 'Rain', cloudy: 'Cloudy', windy: 'Windy' },
    keys: { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' },
  };
}
