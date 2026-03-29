export interface Report<T> {
    generate(): Promise<T>;
}
export {ProductCategoriesReport} from "./product-categories.report.ts";