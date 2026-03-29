import {isMainThread, parentPort, workerData} from "node:worker_threads";
import type {ExporterType} from "../exporters";
import {ExporterFactory} from "../exporters/factory";
import type {ReportType} from "../reports";
import {ReportFactory} from "../reports/factory";
import {WorkerErrorResponse, WorkerResponse} from "./report.service";

type WorkerRequest = {
    reportType: ReportType;
    exporterType: ExporterType;
};

async function run(): Promise<void> {
    if (!parentPort) {
        throw new Error("Worker thread has no parent port");
    }

    const input = workerData as WorkerRequest;
    const exporter = new ExporterFactory().create(input.exporterType);
    const report = new ReportFactory().create(input.reportType);
    const exportedData = await exporter.export(report);
    const response: WorkerResponse = {
        fileExtension: exporter.fileExtension,
        data: exportedData,
    };

    parentPort.postMessage(response);
}

if (!isMainThread) {
    run().catch((error: unknown) => {
        if (!parentPort) {
            return;
        }

        const message = error instanceof Error ? error.message : String(error);
        const response: WorkerErrorResponse = {error: message};

        parentPort.postMessage(response);
    });
}
