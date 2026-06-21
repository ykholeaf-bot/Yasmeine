/**
 * Utility functions for SPE SU SC BD Hub
 */

export function detectDirection(text: string): 'rtl' | 'ltr' {
  if (!text) return 'ltr';
  // Check if string contains Arabic characters
  const arabicRegex = /[\u0600-\u06FF]/;
  // Test first 40 non-space characters
  const stripped = text.replace(/\s+/g, '').slice(0, 40);
  for (let i = 0; i < stripped.length; i++) {
    if (arabicRegex.test(stripped[i])) {
      return 'rtl';
    }
  }
  return 'ltr';
}

/**
 * Format date nicely
 */
export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return dateString;
  }
}
