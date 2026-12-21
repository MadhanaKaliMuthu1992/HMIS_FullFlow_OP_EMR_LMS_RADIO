export class RandomData {
  static firstName(prefix = 'Dinesh'): string {
    const letters = Array.from({ length: 5 }, () =>
      String.fromCharCode(65 + Math.floor(Math.random() * 26))
    ).join('');
    return `${prefix}${letters}`;
  }

  static mobile(): string {
    return `9${Math.floor(100000000 + Math.random() * 900000000)}`;
  }
}
