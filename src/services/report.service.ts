import fs from "node:fs/promises";
import uuid from "uuid";
import type {ReportType} from "../reports";
import type {ExporterType} from "../exporters";
import type {ReportFactory} from "../reports/factory";
import type {ExporterFactory} from "../exporters/factory";

type ReportFileName = string;

export class ReportService {
    constructor(private readonly reportFactory: ReportFactory, private readonly exporterFactory: ExporterFactory) {
    }

    public async generate(reportType: ReportType, exporterType: ExporterType, isGenerated: (fileName: string) => void): Promise<ReportFileName> {
        const exporter = this.exporterFactory.create(exporterType);
        const data = await exporter.export(this.reportFactory.create(reportType));
        const reportFileName = `${uuid.v4()}.${exporter.fileExtension}`;

        fs.writeFile(`generated-reports/${reportFileName}`, data as string)
            // TODO: Handle error by calling different event
            .then(() => isGenerated(reportFileName)).catch(error => console.error("Error writing file:", error));

        return reportFileName;
    }
}
