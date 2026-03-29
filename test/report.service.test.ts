import assert from "node:assert";
import {ReportService} from "../src/serivces/report.service";
import {ReportFactoryMock} from "./mocks/report.factory.mock";
import {ExporterFactory} from "../src/exporters/factory";
import {ProductCategoriesReport, ReportType} from "../src/reports";
import {ExporterType} from "../src/exporters";
import {ProductDataStorageMock} from "./mocks/product.data-storage.mock";

describe("ReportService", function () {
    it("should generate report and export it to the required format", async function () {
        const service = new ReportService(new ReportFactoryMock(), new ExporterFactory());
        const expected = JSON.stringify(await new ProductCategoriesReport(new ProductDataStorageMock()).generate())

        const result = await service.generate(ReportType.PRODUCT_CATEGORIES, ExporterType.JSON);

        assert.strictEqual(result, expected);
    });
});
