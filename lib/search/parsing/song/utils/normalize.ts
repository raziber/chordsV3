/**
 * Normalizes text using Unicode Normalization Form Compatibility Composition (NFKC)
 * This converts various Unicode representations to their canonical form
 *
 * @param txt The text to normalize
 * @returns Normalized text or empty string if input is null/undefined
 */
export const normalize = (txt: string) => txt?.normalize('NFKC') ?? '';
