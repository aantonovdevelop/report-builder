import {Report} from "../reports";

export enum ExporterType {
    JSON,
    XML,
    XLS,
}

export interface ReportExporter<T> {
    export(report: Report<unknown>): Promise<T>
}

export {JSONExporter} from "./json.exporter";
