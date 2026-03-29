import express, {Response} from "express";
import body from "body-parser";
import cors from "cors";
import {access} from "node:fs/promises";
import path from "node:path";
import {ReportService} from "../services/report.service";
import {ExporterFactory} from "../exporters/factory";
import {ReportFactory} from "../reports/factory";

const GENERATED_REPORTS_DIRECTORY = path.resolve("generated-reports");
const FILE_NAME_PATTERN = /^[A-Za-z0-9._-]+$/;

export class RestAPI {
    private readonly application: express.Express;
    private readonly clients: Map<string, Response> = new Map();

    constructor() {
        this.application = express();
        this.application.use(cors());
        this.application.use(body.json());

        this.application.post("/api/report/:clientId", async (req, res) => {
            await new ReportService(new ReportFactory(), new ExporterFactory())
                .generate(req.body.report, req.body.exporter, (fileName) => this.sendDoneMessage(fileName))

            res.send().status(200);
        });

        this.application.get("/api/report/download/:fileName", async (req, res) => {
            try {
                const filePath = await this.resolveFilePath(req.params.fileName);

                return res.download(filePath, req.params.fileName, (error) => {
                    if (error && !res.headersSent) {
                        res.status(500).send("Failed to download file");
                    }
                });
            } catch (error) {
                return res.send(404);
            }
        });

        this.application.get("/api/events/:clientId", async (req, res) => {
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');

            res.write("data: Connected\n\n");

            this.clients.set(req.params.clientId, res);
        });
    }

    public start(port: number): void {
        this.application.listen(port, () => {
            console.log(`Server started on port ${port}`);
        });
    }

    private sendDoneMessage(fileName: string) {
        this.clients.forEach((client) => {
            client.write(`data: completed ${fileName}\n\n`);
        });
    }

    private async resolveFilePath(fileName: string): Promise<string> {
        if (!fileName || !FILE_NAME_PATTERN.test(fileName)) {
            throw new Error("Invalid file name");
        }

        const resolvedFilePath = path.resolve(GENERATED_REPORTS_DIRECTORY, fileName);
        const allowedPrefix = `${GENERATED_REPORTS_DIRECTORY}${path.sep}`;

        if (resolvedFilePath !== GENERATED_REPORTS_DIRECTORY && !resolvedFilePath.startsWith(allowedPrefix)) {
            throw new Error("Invalid file name");
        }

        try {
            await access(resolvedFilePath);
        } catch {
            throw new Error("Invalid file name");
        }

        return resolvedFilePath;
    }
}
