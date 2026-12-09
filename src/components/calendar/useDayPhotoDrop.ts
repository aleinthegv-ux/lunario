import type React from 'react';
import { useMemo, useState } from 'react';
import { useStore, type PhotoItem } from '../../state/store';

export function useDayPhotoDrop(interactive: boolean) {
  const { state, dispatch, uploadFiles } = useStore();
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  const photoMap = useMemo(() => {
    const map = new Map<string, PhotoItem>();
    for (const p of state.photos) {
      map.set(p.id, p);
    }
    return map;
  }, [state.photos]);

  const bindDayDrop = (key: string) => ({
    onDragOver: (e: React.DragEvent<HTMLButtonElement>) => {
      if (!interactive) return;
      if (
        e.dataTransfer.types.includes('application/x-lunario-photo') ||
        e.dataTransfer.types.includes('Files')
      ) {
        e.preventDefault();
        e.stopPropagation();
        if (dragOverKey !== key) {
          setDragOverKey(key);
        }
      }
    },
    onDragLeave: () => {
      if (dragOverKey === key) {
        setDragOverKey(null);
      }
    },
    onDrop: async (e: React.DragEvent<HTMLButtonElement>) => {
      if (!interactive) return;
      e.preventDefault();
      e.stopPropagation();
      setDragOverKey(null);

      const photoId = e.dataTransfer.getData('application/x-lunario-photo');
      if (photoId) {
        dispatch({ type: 'SET_DAY_PHOTO', key, photoId });
        dispatch({ type: 'SET_SELECTION', selection: { kind: 'day', key } });
        return;
      }

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        await uploadFiles([e.dataTransfer.files[0]], { dayKey: key });
        dispatch({ type: 'SET_SELECTION', selection: { kind: 'day', key } });
      }
    },
  });

  return {
    photoMap,
    dragOverKey,
    bindDayDrop,
  };
}
