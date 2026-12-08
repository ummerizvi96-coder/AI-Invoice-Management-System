
import { useEffect, useState } from "react";
import { getHealth, uploadDataset } from "./services/api";

import {
  LayoutDashboard,
  Database,
  FileUp,
  FileText,
  Table2,
  BarChart3,
  Settings,
  Search,
  Bell,
  Plus,
  Upload,
  Files,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ArrowUpRight,
  Menu,
  X,
} from "lucide-react";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Data Sources", icon: Database },
  { name: "Upload Dataset", icon: FileUp },
  { name: "Document AI", icon: FileText },
  { name: "Data Explorer", icon: Table2 },
  { name: "Analytics", icon: BarChart3 },
  { name: "Settings", icon: Settings },
];

type DatasetRow = Record<string, unknown>;

interface UploadResult {
  filename: string;
  file_type: string;
  message: string;
  columns: string[];
  total_records: number;
  preview: DatasetRow[];
  file_path?: string;
}

const initialRecords = [
  {
    name: "Amazon Retail India",
    type: "Invoice",
    date: "06 Dec 2026",
    amount: "₹5,900",
    status: "Processed",
  },
  {
    name: "Sample Receipt",
    type: "Receipt",
    date: "05 Dec 2026",
    amount: "₹30,800",
    status: "Review",
  },
  {
    name: "Sales Dataset",
    type: "CSV Dataset",
    date: "04 Dec 2026",
    amount: "—",
    status: "Processed",
  },
];

function App() {
  const [active, setActive] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [records, setRecords] = useState(initialRecords);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);

  const [backendStatus, setBackendStatus] = useState("Checking...");

  
  useEffect(() => {
    getHealth()
      .then((data) => {
        setBackendStatus(
          data.status === "healthy" ? "Connected" : "Unavailable"
        );
      })
      .catch((error) => {
        console.error("Backend connection error:", error);
        setBackendStatus("Disconnected");
      });
  }, []);

  // Use the latest uploaded dataset in Data Explorer.
  const uploadedRows: DatasetRow[] = uploadResult?.preview ?? [];
  const uploadedColumns: string[] = uploadResult?.columns ?? [];

  const filteredDatasetRows = uploadedRows.filter((row) =>
    Object.values(row).some((value) =>
      String(value ?? "").toLowerCase().includes(search.toLowerCase())
    )
  );
  async function handleUpload() {
    if (!selectedFile) return;

    setUploading(true);
    setUploadMessage("");
    setUploadError("");
    setUploadResult(null);

    try {
      const result: UploadResult = await uploadDataset(selectedFile);

      setUploadResult(result);
      setUploadMessage(
        result.message || "File uploaded successfully!"
      );

      const fileType =
        selectedFile.name.split(".").pop()?.toUpperCase() || "File";

      setRecords((previous) => [
        {
          name: selectedFile.name,
          type: `${fileType} Dataset`,
          date: new Date().toLocaleDateString("en-IN"),
          amount: "—",
          status:
            result.columns?.length > 0 ? "Processed" : "Uploaded",
        },
        ...previous,
      ]);

      setSelectedFile(null);
    } catch (error: unknown) {
      console.error("Upload error:", error);

      const apiError = error as {
        response?: { data?: { detail?: string } };
      };

      setUploadError(
        apiError.response?.data?.detail ||
          "File upload failed. Please check your backend connection and try again."
      );
    } finally {
      setUploading(false);
    }
  }

  // Dashboard statistics
  const stats = [
    {
      title: "Total Records",
      value: records.length.toString(),
      note: "Available in workspace",
      icon: Files,
      iconStyle: "bg-blue-50 text-blue-600",
    },
    {
      title: "Data Sources",
      value: "0",
      note: "Connect your databases",
      icon: Database,
      iconStyle: "bg-violet-50 text-violet-600",
    },
    {
      title: "Processed",
      value: records
        .filter((record) => record.status === "Processed")
        .length.toString(),
      note: "Successfully processed",
      icon: CheckCircle2,
      iconStyle: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Needs Review",
      value: records
        .filter((record) => record.status === "Review")
        .length.toString(),
      note: "Require your attention",
      icon: Clock3,
      iconStyle: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-white transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2">
              <Database size={22} />
            </div>

            <div>
              <h1 className="font-bold">DataFlow AI</h1>
              <p className="text-xs text-slate-400">
                Management Platform
              </p>
            </div>
          </div>

          <button
            className="lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  onClick={() => {
                    setActive(item.name);
                    setMobileOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
                    active === item.name
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-800 p-4">
          <div className="flex items-center gap-3 rounded-lg bg-slate-900 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 font-bold">
              UR
            </div>

            <div>
              <p className="text-sm font-semibold">Workspace Admin</p>
              <p className="text-xs text-slate-400">Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-64">

        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-lg font-bold">{active}</h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Manage and monitor your data workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50">
              <Bell size={19} />
            </button>

            <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700 sm:flex">
              UR
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8">

          {/* Overview */}
          {active === "Overview" && (
            <>
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">
                    Welcome to DataFlow AI
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    Your unified platform for documents, datasets and databases.
                  </p>
                </div>

                <button
                  onClick={() => setActive("Data Sources")}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Plus size={18} />
                  Add Data Source
                </button>
              </div>

              {/* Statistics Cards */}
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">
                          {item.title}
                        </p>

                        <div className={`rounded-lg p-2 ${item.iconStyle}`}>
                          <Icon size={20} />
                        </div>
                      </div>

                      <h3 className="mt-4 text-3xl font-bold text-slate-900">
                        {item.value}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.note}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Quick Actions and Platform Status */}
              <div className="mt-8 grid gap-6 xl:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        Quick Actions
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        Choose what you want to do next.
                      </p>
                    </div>

                    <ArrowUpRight className="text-slate-400" />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      {
                        title: "Connect Database",
                        desc: "Connect SQL databases and data sources.",
                        icon: Database,
                        page: "Data Sources",
                      },
                      {
                        title: "Upload Dataset",
                        desc: "Import CSV, Excel and JSON files.",
                        icon: Upload,
                        page: "Upload Dataset",
                      },
                      {
                        title: "Process Documents",
                        desc: "Extract information from invoices and PDFs.",
                        icon: FileText,
                        page: "Document AI",
                      },
                      {
                        title: "Explore Data",
                        desc: "Search and review your available records.",
                        icon: Table2,
                        page: "Data Explorer",
                      },
                    ].map((action) => {
                      const Icon = action.icon;

                      return (
                        <button
                          key={action.title}
                          onClick={() => setActive(action.page)}
                          className="flex items-start gap-4 rounded-xl border border-slate-200 p-4 text-left hover:border-blue-300 hover:bg-blue-50/40"
                        >
                          <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
                            <Icon size={21} />
                          </div>

                          <div>
                            <p className="font-semibold text-slate-800">
                              {action.title}
                            </p>

                            <p className="mt-1 text-xs leading-5 text-slate-500">
                              {action.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Platform Status */}
                <div className="rounded-xl border border-slate-200 bg-white p-6">
                  <h3 className="font-bold text-slate-900">
                    Platform Status
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Application connectivity
                  </p>

                  <div className="mt-6 flex items-center gap-3">
                    <CheckCircle2 className="text-emerald-500" />

                    <div>
                      <p className="text-sm font-semibold">
                        Frontend Active
                      </p>
                      <p className="text-xs text-slate-500">
                        React application running
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    {backendStatus === "Connected" ? (
                      <CheckCircle2 className="text-emerald-500" />
                    ) : (
                      <AlertCircle className="text-amber-500" />
                    )}

                    <div>
                      <p className="text-sm font-semibold">
                        Backend {backendStatus}
                      </p>

                      <p className="text-xs text-slate-500">
                        FastAPI connection status
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Upload Dataset */}
          {active === "Upload Dataset" && (
            <div className="mx-auto max-w-4xl">
              <h2 className="text-xl font-bold">Upload a Dataset</h2>

              <p className="mt-2 text-sm text-slate-500">
                Import CSV, Excel, JSON, PDF or image files.
              </p>

              <div className="mt-6 rounded-xl border-2 border-dashed border-slate-300 bg-white p-10 text-center">
                <Upload className="mx-auto text-blue-600" size={42} />

                <h3 className="mt-4 font-semibold">
                  Choose a file to upload
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  CSV, XLSX, XLS, JSON, PDF, JPG or PNG
                </p>

                <input
                  type="file"
                  accept=".csv,.xlsx,.xls,.json,.pdf,.jpg,.jpeg,.png"
                  className="mx-auto mt-6 block max-w-full text-sm"
                  onChange={(event) => {
                    setSelectedFile(event.target.files?.[0] || null);
                    setUploadMessage("");
                    setUploadError("");
                    setUploadResult(null);
                  }}
                />

                {selectedFile && (
                  <p className="mt-4 text-sm font-medium text-blue-700">
                    Selected: {selectedFile.name}
                  </p>
                )}

                <button
                  onClick={handleUpload}
                  disabled={!selectedFile || uploading}
                  className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {uploading ? "Uploading..." : "Upload Dataset"}
                </button>

                {uploading && (
                  <p className="mt-3 text-sm text-blue-600">
                    Please wait. Your file is being uploaded and processed.
                  </p>
                )}

                {uploadMessage && (
                  <p className="mt-4 text-sm font-medium text-green-600">
                    {uploadMessage}
                  </p>
                )}

                {uploadError && (
                  <p className="mt-4 text-sm font-medium text-red-600">
                    {uploadError}
                  </p>
                )}
              </div>

              {/* Dataset Upload Result */}
              {uploadResult && (
                <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="text-emerald-500" size={22} />

                    <h3 className="text-lg font-bold text-slate-900">
                      Dataset Upload Result
                    </h3>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-slate-50 p-4">
                      <p className="text-xs text-slate-500">File Name</p>
                      <p className="mt-1 break-all text-sm font-semibold">
                        {uploadResult.filename}
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-4">
                      <p className="text-xs text-slate-500">File Type</p>
                      <p className="mt-1 text-sm font-semibold">
                        {uploadResult.file_type}
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-4">
                      <p className="text-xs text-slate-500">Total Records</p>
                      <p className="mt-1 text-sm font-semibold">
                        {uploadResult.total_records}
                      </p>
                    </div>
                  </div>

                  {uploadResult.columns?.length > 0 && (
                    <>
                      <h4 className="mt-6 font-semibold text-slate-800">
                        Data Preview
                      </h4>

                      <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                              {uploadResult.columns.map((column) => (
                                <th key={column} className="p-3">
                                  {column}
                                </th>
                              ))}
                            </tr>
                          </thead>

                          <tbody>
                            {uploadResult.preview.map(
                              (row, index) => (
                                <tr
                                  key={index}
                                  className="border-t border-slate-100"
                                >
                                  {uploadResult.columns.map(
                                    (column) => (
                                      <td
                                        key={column}
                                        className="max-w-xs break-words p-3"
                                      >
                                        {String(row[column] ?? "—")}
                                      </td>
                                    )
                                  )}
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}

                  {uploadResult.columns?.length === 0 && (
                    <p className="mt-5 text-sm text-slate-500">
                      File saved successfully. Data extraction for this
                      document format will be available in the Document AI
                      module.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Data Sources */}
          {active === "Data Sources" && (
            <div>
              <h2 className="text-xl font-bold">Connect Data Sources</h2>

              <p className="mt-2 text-sm text-slate-500">
                Database connectors will be configured in the backend
                integration phase.
              </p>

              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {["PostgreSQL", "MySQL", "SQLite"].map((database) => (
                  <div
                    key={database}
                    className="rounded-xl border border-slate-200 bg-white p-6"
                  >
                    <Database className="text-blue-600" size={28} />

                    <h3 className="mt-4 font-bold">{database}</h3>

                    <p className="mt-2 text-sm text-slate-500">
                      Database connector
                    </p>

                    <button
                      disabled
                      className="mt-5 rounded-lg bg-slate-100 px-4 py-2 text-sm text-slate-500"
                    >
                      Coming soon
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Data Explorer */}
          {active === "Data Explorer" && (
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold">Data Explorer</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Explore and search your uploaded dataset.
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2">
                  <Search size={17} className="text-slate-400" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search dataset..."
                    className="w-full text-sm outline-none"
                  />
                </div>
              </div>

              {uploadResult ? (
                <>
                  <div className="mb-5 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-blue-50 p-4">
                      <p className="text-xs text-slate-500">Dataset</p>
                      <p className="mt-1 break-all font-semibold">
                        {uploadResult.filename}
                      </p>
                    </div>

                    <div className="rounded-lg bg-violet-50 p-4">
                      <p className="text-xs text-slate-500">File Type</p>
                      <p className="mt-1 font-semibold">
                        {uploadResult.file_type}
                      </p>
                    </div>

                    <div className="rounded-lg bg-emerald-50 p-4">
                      <p className="text-xs text-slate-500">Total Records</p>
                      <p className="mt-1 font-semibold">
                        {uploadResult.total_records}
                      </p>
                    </div>
                  </div>

                  {uploadedColumns.length > 0 ? (
                    <>
                      <p className="mb-3 text-sm text-slate-500">
                        Showing {filteredDatasetRows.length} matching rows from
                        the available preview (maximum 10 rows).
                      </p>

                      <div className="overflow-x-auto rounded-lg border border-slate-200">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                              {uploadedColumns.map((column) => (
                                <th key={column} className="p-3">
                                  {column}
                                </th>
                              ))}
                            </tr>
                          </thead>

                          <tbody>
                            {filteredDatasetRows.map((row, index) => (
                              <tr
                                key={index}
                                className="border-t border-slate-100"
                              >
                                {uploadedColumns.map((column) => (
                                  <td key={column} className="p-3">
                                    {String(row[column] ?? "—")}
                                  </td>
                                ))}
                              </tr>
                            ))}

                            {filteredDatasetRows.length === 0 && (
                              <tr>
                                <td
                                  colSpan={uploadedColumns.length}
                                  className="p-6 text-center text-slate-500"
                                >
                                  No matching data found.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : (
                    <p className="rounded-lg bg-slate-50 p-5 text-sm text-slate-500">
                      This file is saved. Structured data preview is not
                      available for this file format yet.
                    </p>
                  )}
                </>
              ) : (
                <div className="py-12 text-center">
                  <Database className="mx-auto text-slate-300" size={42} />
                  <h3 className="mt-3 font-semibold text-slate-700">
                    No dataset uploaded yet
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Upload a CSV, Excel or JSON file to explore its data.
                  </p>
                  <button
                    onClick={() => setActive("Upload Dataset")}
                    className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    Upload Dataset
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Other Modules */}
          {active !== "Overview" &&
            active !== "Upload Dataset" &&
            active !== "Data Sources" &&
            active !== "Data Explorer" && (
              <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
                <Database className="mx-auto text-blue-600" size={40} />

                <h2 className="mt-4 text-xl font-bold">{active}</h2>

                <p className="mt-2 text-sm text-slate-500">
                  This module will be implemented in the next development
                  phase.
                </p>
              </div>
            )}
        </div>
      </main>
    </div>
  );
}

export default App;
