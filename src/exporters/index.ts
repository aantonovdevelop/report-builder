import {Report} from "../reports";

export enum ExporterType {
    JSON,
    XML,
    XLS,
}

export abstract class ReportExporter {
    protected constructor(public readonly fileExtension: string) {
    }

    abstract export(report: Report<unknown>): Promise<string>
}

export {JSONExporter} from "./json.exporter";
export {XLSXExporter} from "./xlsx.exporter";
