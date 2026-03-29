import {Report} from "./index.ts";
import {DataStorage, Product, ProductCategory, ProductPrice} from "../storages";

type ProductCategoriesReportResult = {
    categories: Array<{ name: string; amount: number }>
}

export class ProductCategoriesReport implements Report<ProductCategoriesReportResult> {
    constructor(private readonly storage: DataStorage<Product>) {
    }

    public async generate(): Promise<ProductCategoriesReportResult> {
        const data = await this.storage.fetch();
        const report: Map<ProductCategory, ProductPrice> = new Map();

        data.forEach(product => {
            const category = product.category;
            const price = product.price;
            report.set(category, (report.get(category) || 0) + price);
        });

        return {
            categories: Array.from(report.entries()).map(([category, price]) => ({name: category, amount: price}))
        };
    }
}
