# Architecture

## Overview

`report-builder` is a TypeScript backend application that generates reports from product data and exports them to different formats.

It supports two integration modes:

- CLI mode (run from terminal)
- REST mode (HTTP + Server-Sent Events for completion notifications)

The system is organized into clear layers:

- API layer (`src/index.ts`, `src/api/rest.ts`)
- Orchestration layer (`src/services/report.service.ts`, `src/services/report.worker.ts`)
- Domain/report layer (`src/reports/*`)
- Export layer (`src/exporters/*`)
- Data access layer (`src/storages/*`)

## Main Classes And Responsibilities

### Entry point and API selection

- `src/index.ts`
- Reads CLI flags (`--api`, `--report`, `--exporter`)
- Chooses API type:
  - `rest` -> starts `RestAPI` on port `3000`
  - `cli` -> triggers report generation via `ReportService` and prints generated file content

### REST API

- `RestAPI` (`src/api/rest.ts`)
- Exposes endpoints:
  - `POST /api/report/:clientId` - start generation
  - `GET /api/events/:clientId` - subscribe to progress/completion events (SSE)
  - `GET /api/report/download/:fileName` - download generated file
- Keeps connected SSE clients in `Map<string, Response>`
- Sends completion message `completed <fileName>` to connected clients
- Protects download endpoint with filename validation + path traversal checks

### Application service and async generation

- `ReportService` (`src/services/report.service.ts`)
- Main orchestration service used by both CLI and REST flows
- Responsibilities:
  - Run report generation/export in a worker thread
  - Build unique report file name with `uuid`
  - Ensure `generated-reports/` exists
  - Save exported content to disk
  - Invoke callback when file write completes

### Worker thread

- `src/services/report.worker.ts`
- Runs heavy work outside main thread:
  - creates report instance via `ReportFactory`
  - creates exporter instance via `ExporterFactory`
  - executes `exporter.export(report)`
  - sends `{fileExtension, data}` back to parent
- Sends structured error message if generation fails

### Report domain

- `Report<T>` interface (`src/reports/index.ts`) defines `generate(): Promise<T>`
- Implementations:
  - `ProductCategoriesReport` - groups products by category and sums prices
  - `AllProductsReport` - returns all products as-is
- `ReportFactory` (`src/reports/factory.ts`) resolves enum `ReportType` to a concrete report class

### Export domain

- `ReportExporter` abstract class (`src/exporters/index.ts`)
  - has `fileExtension`
  - defines `export(report): Promise<string>`
- Implementations:
  - `JSONExporter` - serializes generated report data as JSON string
  - `XLSXExporter` - converts generated data to Excel workbook via `xlsx`
- `ExporterFactory` (`src/exporters/factory.ts`) resolves enum `ExporterType` to concrete exporter class

### Data access

- `DataStorage<T>` interface (`src/storages/index.ts`) defines `fetch(): Promise<T[]>`
- `ProductDataStorage` (`src/storages/product.data-storage.ts`) fetches products from `https://fakestoreapi.com/products`
- Report classes depend on storage abstraction, not concrete transport details

## Connections Between Classes

1. API entry (`index.ts`) receives input (CLI flags) or starts REST server.
2. REST/CLI calls `ReportService.generate(reportType, exporterType, callback)`.
3. `ReportService` starts worker thread (`report.worker.ts`) with requested enum values.
4. Worker uses:
   - `ReportFactory` -> report instance
   - `ExporterFactory` -> exporter instance
5. Exporter calls `report.generate()`.
6. Report pulls data through `DataStorage` implementation.
7. Worker returns exported payload + extension.
8. `ReportService` writes file to `generated-reports/<uuid>.<ext>`.
9. Completion callback notifies:
   - CLI: print generated file content
   - REST: send SSE completion event; file is downloadable by endpoint

## Main Solutions And Patterns Used

### 1. Factory pattern for extensibility

- `ReportFactory` and `ExporterFactory` isolate construction logic.
- New report/exporter types are added by:
  - implementing class
  - extending enum
  - adding factory switch case

### 2. Strategy-like pluggable generation pipeline

- Reports encapsulate data-shaping logic.
- Exporters encapsulate serialization/format logic.
- Any report can be combined with any exporter through shared interfaces.

### 3. Worker threads for non-blocking execution

- Generation/export runs in `Worker`, keeping API thread responsive.
- Parent thread receives typed success/error responses.

### 4. Event-driven completion notifications

- REST API uses Server-Sent Events (`/api/events/:clientId`) to notify clients when report is ready.
- Frontend can start generation and wait for completion asynchronously.

### 5. Secure file download path handling

- Download endpoint validates filename and restricts resolved path to `generated-reports/`.
- Prevents directory traversal for file downloads.

### 6. Containerized deployment

- `docker-compose.yml` runs backend + nginx frontend.
- Frontend backend URL is injected from `.env` (`BACKEND_HOST`) using startup replacement script.

## Runtime Flows

### CLI flow

1. `node dist/index.js --api cli --report ... --exporter ...`
2. `ReportService` generates file via worker
3. CLI reads generated file and prints content

### REST flow

1. Client subscribes to `/api/events/:clientId`
2. Client sends `POST /api/report/:clientId`
3. `ReportService` generates file via worker
4. REST API emits `completed <fileName>` over SSE
5. Client downloads file via `/api/report/download/:fileName`
