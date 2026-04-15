import type { SoundscapePayload } from "../types";

export interface SoundscapeEntry {
  id: string;
  name: string;
  description: string;
  payload: SoundscapePayload;
}

export const seedSoundscapes: SoundscapeEntry[] = [
  {
    id: "rain_on_leaves",
    name: "Rain on Leaves",
    description: "Gentle rain falling through a forest canopy",
    payload: {
      audioUrl: "soundscapes/rain-on-leaves.mp3",
      durationSeconds: 3600,
      loopable: true,
    },
  },
  {
    id: "ocean_drift",
    name: "Ocean Drift",
    description: "Slow ocean waves with distant seabirds",
    payload: {
      audioUrl: "soundscapes/ocean-drift.mp3",
      durationSeconds: 3600,
      loopable: true,
    },
  },
  {
    id: "night_campfire",
    name: "Night Campfire",
    description: "Crackling fire under a clear night sky",
    payload: {
      audioUrl: "soundscapes/night-campfire.mp3",
      durationSeconds: 3600,
      loopable: true,
    },
  },
];
