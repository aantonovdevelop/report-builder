import assert from "node:assert";
import {ProductDataStorageMock} from "./mocks/product.data-storage.mock.ts";
import {ProductCategoriesReport} from "../src/reports";

describe('ProductCategoriesReport', function () {
    it('should generate report with correct data', async function () {
        const report = new ProductCategoriesReport(new ProductDataStorageMock());

        const result = await report.generate();

        assert.strictEqual(result.categories.length, 2);
        assert.strictEqual(result.categories.find((category) => category.name === 'Category 1')?.amount, 30);
        assert.strictEqual(result.categories.find((category) => category.name === 'Category 2')?.amount, 70);
    });
});
