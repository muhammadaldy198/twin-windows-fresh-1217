export const SCENES = [
  { name: 'Harbour Dawn', sky: '#8ecae6', far: '#457b9d', ground: '#1d3557', accent: '#ffb703', seed: 11, motif: 'boats' },
  { name: 'Orchard Noon', sky: '#b7e4c7', far: '#40916c', ground: '#1b4332', accent: '#ef476f', seed: 23, motif: 'trees' },
  { name: 'Night Market', sky: '#1d3557', far: '#3a506b', ground: '#14213d', accent: '#ffd166', seed: 37, motif: 'lamps' },
  { name: 'Desert Post Office', sky: '#ffe5b4', far: '#e09f3e', ground: '#9e2a2b', accent: '#335c67', seed: 41, motif: 'cactus' },
  { name: 'Snowy Station', sky: '#caf0f8', far: '#90e0ef', ground: '#edf6f9', accent: '#d90429', seed: 53, motif: 'train' },
  { name: 'Rainy Bookshop', sky: '#a8dadc', far: '#457b9d', ground: '#1d3557', accent: '#f4a261', seed: 67, motif: 'windows' },
  { name: 'Volcano Picnic', sky: '#ffd6a5', far: '#bc4749', ground: '#386641', accent: '#6a4c93', seed: 71, motif: 'picnic' },
  { name: 'Moonlit Aquarium', sky: '#073b4c', far: '#118ab2', ground: '#06d6a0', accent: '#ffd166', seed: 83, motif: 'fish' },
];

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function makeDifferences(sceneIndex) {
  const random = seededRandom(1000 + sceneIndex * 97);
  const kinds = ['colour', 'missing', 'extra', 'moved', 'size', 'stripe'];
  const differences = [];
  for (let i = 0; i < 12; i += 1) {
    differences.push({
      id: i,
      x: 55 + (i % 4) * 140 + Math.floor(random() * 45),
      y: 80 + Math.floor(i / 4) * 115 + Math.floor(random() * 38),
      r: 30,
      kind: kinds[i % kinds.length],
      hue: Math.floor(random() * 360),
    });
  }
  return differences;
}
