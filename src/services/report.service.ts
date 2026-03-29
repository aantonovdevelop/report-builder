import fs from "node:fs/promises";
import uuid from "uuid";
import path from "node:path";
import {Worker, type WorkerOptions} from "node:worker_threads";
import type {ReportType} from "../reports";
import type {ExporterType} from "../exporters";

type ReportFileName = string;
export type WorkerSuccessResponse = {
    fileExtension: string;
    data: string;
};
export type WorkerErrorResponse = {
    error: string;
};
export type WorkerResponse = WorkerSuccessResponse | WorkerErrorResponse;

function isError(response: WorkerResponse): response is WorkerErrorResponse {
    return "error" in response;
}

export class ReportService {
    public async generate(reportType: ReportType, exporterType: ExporterType, isGenerated: (fileName: string) => void): Promise<ReportFileName> {
        const workerResult = await this.runWorker(reportType, exporterType);
        const reportFileName = `${uuid.v4()}.${workerResult.fileExtension}`;
        const filePath = path.join("generated-reports", reportFileName);

        await fs.mkdir("generated-reports", {recursive: true});

        void fs.writeFile(filePath, workerResult.data).then(() => isGenerated(reportFileName));

        return reportFileName;
    }

    private async runWorker(reportType: ReportType, exporterType: ExporterType): Promise<WorkerSuccessResponse> {
        const workerFileExtension = path.extname(__filename);
        const workerScriptPath = path.resolve(__dirname, `report.worker${workerFileExtension}`);
        const workerOptions: WorkerOptions = {
            workerData: {
                reportType,
                exporterType,
            },
        };

        if (workerFileExtension === ".ts") {
            workerOptions.execArgv = ["-r", "ts-node/register"];
        }

        const worker = new Worker(workerScriptPath, workerOptions);

        return new Promise<WorkerSuccessResponse>((resolve, reject) => {
            worker.once("message", async (message: WorkerResponse) => {
                void worker.terminate();

                if (isError(message)) {
                    return reject(new Error(message.error));
                }

                resolve(message);
            });

            worker.once("error", (error) => {
                reject(error);
            });

            worker.once("exit", (code) => {
                if (code !== 0) {
                    reject(new Error(`Worker exited with code ${code}`));
                }
            });
        });
    }
}
