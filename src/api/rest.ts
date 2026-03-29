import express, {Response} from "express";
import body from "body-parser";
import cors from "cors";
import {ReportService} from "../serivces/report.service";
import {ExporterFactory} from "../exporters/factory";
import {ReportFactory} from "../reports/factory";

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
}
