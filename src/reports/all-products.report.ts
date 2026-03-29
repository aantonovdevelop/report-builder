import {Report} from "./index";
import {DataStorage, Product} from "../storages";

export type AllProductsReportResult = Array<Product>;

export class AllProductsReport implements Report<AllProductsReportResult> {
    constructor(private readonly storage: DataStorage<Product>) {
    }

    public async generate(): Promise<AllProductsReportResult> {
        return this.storage.fetch();
    }
}
