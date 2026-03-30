import assert from "node:assert";
import fs from "node:fs/promises";
import {ReportService} from "../src/services/report.service";
import {ProductCategoriesReport, ReportType} from "../src/reports";
import {ExporterType} from "../src/exporters";
import {ProductDataStorageMock} from "./mocks/product.data-storage.mock";

describe("ReportService", function () {
    it("should generate report and export it to the required format", async function () {
        const service = new ReportService();
        const expected = JSON.stringify(await new ProductCategoriesReport(new ProductDataStorageMock()).generate())

        return new Promise((resolve, reject) => {
            service.generate(ReportType.PRODUCT_CATEGORIES, ExporterType.JSON, async (fileName) => {
                const result = await fs.readFile(`generated-reports/${fileName}`, "utf-8");

                try {
                    assert.strictEqual(result, expected);
                } catch(error) {
                    return reject(error);
                }

                return resolve();
            });
        })
    });
});
