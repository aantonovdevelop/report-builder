import {ReportType} from "./reports";
import {ExporterType} from "./exporters";
import {ReportFactory} from "./reports/factory";
import {ExporterFactory} from "./exporters/factory";
import {ReportService} from "./serivces/report.service";

const REPORT_FLAG = "--report";
const EXPORTER_FLAG = "--exporter";

const REPORT_VALUES: Record<string, ReportType> = {
    "product-categories": ReportType.PRODUCT_CATEGORIES,
};

const EXPORTER_VALUES: Record<string, ExporterType> = {
    "json": ExporterType.JSON,
};

function getArgValue(args: readonly string[], flag: string): string {
    const index = args.indexOf(flag);

    if (index === -1 || index + 1 >= args.length) {
        throw new Error(`Missing required parameter: ${flag}`);
    }

    return args[index + 1] as string;
}

function parseReportType(value: string): ReportType {
    const reportType = REPORT_VALUES[value.toLowerCase()];

    if (reportType === undefined) {
        throw new Error(`Unsupported report: ${value}. Allowed values: product-categories`);
    }

    return reportType;
}

function parseExporterType(value: string): ExporterType {
    const exporterType = EXPORTER_VALUES[value.toLowerCase()];

    if (exporterType === undefined) {
        throw new Error(`Unsupported exporter: ${value}. Allowed values: json`);
    }

    return exporterType;
}

function printUsage(): void {
    console.error("Usage: node dist/index.js --report <name> --exporter <name>");
}

async function main(): Promise<void> {
    const args = process.argv.slice(2);
    const reportArg = getArgValue(args, REPORT_FLAG);
    const exporterArg = getArgValue(args, EXPORTER_FLAG);

    const report = parseReportType(reportArg);
    const exporter = parseExporterType(exporterArg);

    const reportService = new ReportService(new ReportFactory(), new ExporterFactory());
    const result = await reportService.generate(report, exporter);

    console.log(result);
}

main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    printUsage();
    process.exitCode = 1;
});
