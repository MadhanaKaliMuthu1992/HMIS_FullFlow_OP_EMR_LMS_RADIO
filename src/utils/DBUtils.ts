/**
 * Database utility extension point.
 * Keep DB credentials in environment variables/secrets.
 */
export class DBUtils {
  static async query(_sql: string): Promise<unknown[]> {
    throw new Error('Configure the database driver and connection before using DBUtils.');
  }
}
