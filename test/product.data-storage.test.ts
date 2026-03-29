import assert from "node:assert";
import {ProductDataStorage} from "../src/storages/product.data-storage.ts";

describe("ProductDataStorage", function () {
    it("should return product data from remote API", async function () {
        const storage = new ProductDataStorage();

        const data = await storage.fetch();

        assert.ok(data.length > 0);
    });
});