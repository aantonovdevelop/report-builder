import fs from "node:fs/promises";
import {ReportType} from "./reports";
import {ExporterType} from "./exporters";
import {ReportFactory} from "./reports/factory";
import {ExporterFactory} from "./exporters/factory";
import {ReportService} from "./services/report.service";
import {RestAPI} from "./api/rest";

const API_FLAG = "--api";
const REPORT_FLAG = "--report";
const EXPORTER_FLAG = "--exporter";

enum APIType {
    REST,
    CLI
}

const API_VALUES: Record<string, APIType> = {
    "rest": APIType.REST,
    "cli": APIType.CLI,
};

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

function parseApiType(value: string): APIType {
    const apiType = API_VALUES[value.toLowerCase()];

    if (apiType === undefined) {
        throw new Error(`Unsupported API type: ${value}. Allowed values: rest, cli`);
    }

    return apiType;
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
    console.error("Usage: node dist/index.js --report <name> --exporter <name> --api <name>");
}

async function main(): Promise<void> {
    const args = process.argv.slice(2);
    const api = parseApiType(getArgValue(args, API_FLAG));

    switch (api) {
        case APIType.REST: {
            new RestAPI().start(3000);

            break;
        }

        case APIType.CLI: {
            const report = parseReportType(getArgValue(args, REPORT_FLAG));
            const exporter = parseExporterType(getArgValue(args, EXPORTER_FLAG));
            const reportService = new ReportService(new ReportFactory(), new ExporterFactory());

            await new Promise<void>((resolve) => {
                reportService.generate(report, exporter, async (fileName) => {
                    console.log(await fs.readFile(`generated-reports/${fileName}`, "utf-8"));

                    resolve();
                });
            });

            break;
        }
    }
}

main().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    printUsage();
    process.exitCode = 1;
});
