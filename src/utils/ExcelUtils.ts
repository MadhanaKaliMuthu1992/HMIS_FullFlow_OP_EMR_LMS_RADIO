/**
 * Excel utility placeholder.
 * Add the xlsx package when Excel-driven execution is enabled.
 */
export class ExcelUtils {
  static read(filePath: string, sheetName: string): unknown[] {
    throw new Error(
      `ExcelUtils.read is not enabled yet. File=${filePath}, Sheet=${sheetName}`
    );
  }
}
