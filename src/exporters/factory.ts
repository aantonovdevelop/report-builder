import {ExporterType, JSONExporter, ReportExporter} from "./index";

export interface ExporterFactory {
    create(type: ExporterType): ReportExporter<unknown>
}

export class ExporterFactory implements ExporterFactory {
    public create(type: ExporterType): ReportExporter<unknown> {
        switch (type) {
            case ExporterType.JSON:
                return new JSONExporter();
            default:
                throw new Error(`Unsupported exporter type: ${type}`);
        }
    }
}
