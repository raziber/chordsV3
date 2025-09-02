/**
 * Icon style constants for consistent icon styling across the app
 * Author: Razi Berg
 */

// ======================= Menu Icon Styles =======================

export const MENU_ICON_SIZE = 32;
export const MENU_ICON_COLOR = "#EBEBEB";
export const MENU_ICON_WEIGHT = "regular" as const;

// ======================= Icon Style Objects =======================

/**
 * Complete style object for menu item icons
 * Use this for consistent styling across all menu items
 */
export const MENU_ICON_STYLE = {
  size: MENU_ICON_SIZE,
  color: MENU_ICON_COLOR,
  weight: MENU_ICON_WEIGHT,
} as const;
