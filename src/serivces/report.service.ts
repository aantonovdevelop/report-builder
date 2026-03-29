import type {ReportType} from "../reports";
import type {ExporterType} from "../exporters";
import type {ReportFactory} from "../reports/factory";
import type {ExporterFactory} from "../exporters/factory";

export class ReportService {
    constructor(private readonly reportFactory: ReportFactory, private readonly exporterFactory: ExporterFactory) {
    }

    public async generate(report: ReportType, exporter: ExporterType): Promise<unknown> {
        return this.exporterFactory.create(exporter).export(this.reportFactory.create(report));
    }
}
