export enum ReportType {
    PRODUCT_CATEGORIES,
    ALL_PRODUCTS,
}

export interface Report<T> {
    generate(): Promise<T>;
}

export {ProductCategoriesReport} from "./product-categories.report";
