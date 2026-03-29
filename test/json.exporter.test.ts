import assert from "node:assert";
import {ProductCategoriesReport} from "../src/reports";
import {ProductDataStorageMock} from "./mocks/product.data-storage.mock";
import {JSONExporter} from "../src/exporters";

describe("JSONExporter", function () {
    it("should export report as formated string", async function () {
        const report = new ProductCategoriesReport(new ProductDataStorageMock());
        const exporter = new JSONExporter();
        const reportData = await report.generate();

        const result = await exporter.export(report);

        assert.strictEqual(result, JSON.stringify(reportData));
    });
});
