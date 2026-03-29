import * as xlsx from "xlsx";
import {ReportExporter} from "./index";
import {Report} from "../reports";

type SheetRow = Record<string, unknown>;

export class XLSXExporter extends ReportExporter<Buffer> {
    constructor() {
        super("xlsx");
    }

    public async export(report: Report<unknown>): Promise<Buffer> {
        const reportData = await report.generate();
        const workbook = xlsx.utils.book_new();

        if (Array.isArray(reportData)) {
            this.appendSheet(workbook, "Report", reportData);
        } else if (this.isRecord(reportData)) {
            const entries = Object.entries(reportData);
            let hasArraySheet = false;

            for (const [key, value] of entries) {
                if (Array.isArray(value)) {
                    this.appendSheet(workbook, key, value);
                    hasArraySheet = true;
                }
            }

            if (!hasArraySheet) {
                this.appendSheet(workbook, "Report", [reportData]);
            }
        } else {
            this.appendSheet(workbook, "Report", [{value: reportData}]);
        }

        return xlsx.write(workbook, {bookType: "xlsx", type: "buffer"});
    }

    private appendSheet(workbook: xlsx.WorkBook, rawName: string, data: unknown[]): void {
        const rows: SheetRow[] = data.length > 0
            ? data.map((item) => this.toRow(item))
            : [{}];
        const worksheet = xlsx.utils.json_to_sheet(rows);
        const sheetName = this.normalizeSheetName(rawName);

        xlsx.utils.book_append_sheet(workbook, worksheet, sheetName);
    }

    private toRow(value: unknown): SheetRow {
        if (this.isRecord(value)) {
            return value;
        }

        return {value};
    }

    private isRecord(value: unknown): value is SheetRow {
        return typeof value === "object" && value !== null && !Array.isArray(value);
    }

    private normalizeSheetName(name: string): string {
        const invalidSymbols = /[\\/?*:[\]]/g;
        const normalized = name.replace(invalidSymbols, "_").trim();

        if (normalized.length === 0) {
            return "Sheet1";
        }

        return normalized.slice(0, 31);
    }
}
