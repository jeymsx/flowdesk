import { useState, useEffect, type Dispatch, type SetStateAction } from 'react';
import { useMusicStore } from '../../store/musicStore';
import { STATIONS } from './stations';
import type { MusicMedia, MusicMediaInput, MusicProvider } from '../../types/domain';

interface UseStationPickerParams {
  media: MusicMedia | null;
  provider: MusicProvider;
  setMedia: (media: MusicMediaInput, autoplay?: boolean) => void;
}

export interface StationPicker {
  /** null = no station picked, -1 = custom link, otherwise an index into STATIONS. */
  stationIdx: number | null;
  setStationIdx: Dispatch<SetStateAction<number | null>>;
  changeStation: (delta: number) => void;
  goToStation: (i: number) => void;
}

/** The YouTube station selection, kept in sync with whatever media is playing. */
export function useStationPicker({ media, provider, setMedia }: UseStationPickerParams): StationPicker {
  const [stationIdx, setStationIdx] = useState<number | null>(() => {
    const current = useMusicStore.getState().media;
    if (!current || current.provider !== 'youtube') return null;
    if (current.listId) return -1;
    const idx = STATIONS.findIndex((entry) => entry.id === current.videoId);
    return idx >= 0 ? idx : 0;
  });

  useEffect(() => {
    if (!media) {
      if (provider === 'youtube') setStationIdx(null);
      return;
    }

    if (media.provider !== 'youtube') {
      setStationIdx(null);
      return;
    }

    if (media.listId) {
      setStationIdx(-1);
      return;
    }

    const idx = STATIONS.findIndex((entry) => entry.id === media.videoId);
    setStationIdx(idx >= 0 ? idx : 0);
  }, [media, provider]);

  const changeStation = (delta: number) => {
    const baseIdx = typeof stationIdx === 'number' && stationIdx >= 0 ? stationIdx : 0;
    const newIdx = baseIdx + delta;
    const clamped = ((newIdx % STATIONS.length) + STATIONS.length) % STATIONS.length;
    const station = STATIONS[clamped];
    setStationIdx(clamped);
    setMedia({ provider: 'youtube', videoId: station.id, listId: null, label: station.title });
  };

  const goToStation = (i: number) => {
    if (Number.isNaN(i)) return;
    setStationIdx(i);
    if (i !== -1) {
      const station = STATIONS[i];
      setMedia({ provider: 'youtube', videoId: station.id, listId: null, label: station.title });
    }
  };

  return { stationIdx, setStationIdx, changeStation, goToStation };
}
