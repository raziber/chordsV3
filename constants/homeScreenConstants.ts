/**
 * Constants for Home screen chart tiles
 * Author: Razi Berg
 */
import { Dimensions } from 'react-native';

export const HOME_CONTENT_PADDING = 32;
export const CHART_TILE_GAP = 8;
export const CHART_TILE_BORDER_RADIUS = 12;
export const CHART_TILE_IMAGE_BORDER_RADIUS = 8;
export const CHART_TILE_TITLE_SIZE = 18;

const CHART_TILE_ASPECT_RATIO = 16 / 9;
const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const CHART_TILE_WIDTH =
  (SCREEN_WIDTH - HOME_CONTENT_PADDING * 2 - CHART_TILE_GAP) / 2;
export const CHART_TILE_HEIGHT = CHART_TILE_WIDTH / CHART_TILE_ASPECT_RATIO;

