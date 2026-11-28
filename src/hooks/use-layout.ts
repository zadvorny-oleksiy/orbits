import { useWindowDimensions } from 'react-native';

/** The card's panel on the right in landscape. */
const PANEL = 320;

/**
 * One adaptive layout: wider than tall (an iPad in landscape) puts the
 * card in a panel on the right and gives the map the rest.
 */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const landscape = width > height;
  return {
    landscape,
    panel: PANEL,
    mapWidth: landscape ? width - PANEL : width,
    height,
    /** A tablet: bigger type. */
    large: Math.min(width, height) >= 700,
  };
}
