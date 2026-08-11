export class TopNavHelper {
  static shouldShowLink(url: string, allowedPrefixes: string[]): boolean {
    const normalizedUrl = url.split('?')[0].split('#')[0];

    return allowedPrefixes.some((prefix) => normalizedUrl === prefix || normalizedUrl.startsWith(prefix + '/'));
  }
}