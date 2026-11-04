import { useRef, useState } from "react";
import axios from "axios";
import { ArrowUpRight, FileText, LoaderCircle, X } from "lucide-react";

interface UploadResponse {
  filename: string;
  row_count: number;
  column_names: string[];
  preview: Record<string, unknown>[];
  missing_values: Record<
    string,
    { missing_count: number; missing_percentage: number }
  >;
  duplicate_rows: {
    duplicate_count: number;
    duplicate_percentage: number;
  };
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<UploadResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectFile = (next: File | null) => {
    if (next && !next.name.toLowerCase().endsWith(".csv")) {
      setError("Only .csv files are supported.");
      return;
    }

    setFile(next);
    setData(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError("");
    setData(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post<UploadResponse>(
        "http://127.0.0.1:8000/upload",
        formData,
      );
      setData(res.data);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || "Could not connect to server");
      } else {
        setError("Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  };

  const totalMissing = data
    ? Object.values(data.missing_values).reduce(
        (sum, col) => sum + col.missing_count,
        0,
      )
    : 0;

  return (
    <main className="min-h-screen bg-[#f7f6f2] text-stone-900 antialiased selection:bg-stone-900 selection:text-stone-50">
      <div className="mx-auto max-w-7xl px-6 py-24 pt-8 sm:px-10">
        {/* Top bar */}
        <header className="flex items-center justify-between border-b border-stone-300 pb-5">
          <div className="flex items-baseline gap-3">
            <span className="text-[17px] font-semibold tracking-tight">
              TidyTable
            </span>
            <span className="hidden text-sm text-stone-500 sm:inline">
              CSV inspector
            </span>
          </div>

          <span className="font-mono text-xs text-stone-500">
            {data ? data.filename : "No file loaded"}
          </span>
        </header>

        {/* Into + Upload */}
        <section className="grid gap-10 pt-14 lg:grid-cols-[1fr_minmax(0,28rem)] lg:gap-10">
          <div className="max-w-xl">
            <h1 className="text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
              Know what's wrong with your CSV before you use it.
            </h1>
            <p className="text-stone-600 mt-5 leading-relaxed text-base">
              Drop in a file to see its shape, which columns have gaps, and
              whether any rows are repeated.
            </p>
          </div>

          <div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                selectFile(e.dataTransfer.files?.[0] ?? null);
              }}
              className={`rounded-lg border bg-white transition-colors ${
                dragging ? "border-stone-900 bg-stone-50" : "border-stone-300"
              }`}
            >
              {file ? (
                <div className="flex items-center gap-3 p-4">
                  <FileText size={16} className="shrink-0 text-stone-500" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm truncate font-medium">{file.name}</p>
                    <p className="text-xs text-stone-500 font-mono">
                      {formatSize(file.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectFile(null)}
                    aria-label="Remove file"
                    className="cursor-pointer rounded p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <label
                  htmlFor="csv-upload"
                  className="block cursor-pointer px-5 py-10 text-center"
                >
                  <p className="text-sm font-medium">
                    Drop a CSV here, or{" "}
                    <span className="underline underline-offset-4">browse</span>
                  </p>
                  <p className="mt-1.5 text-xs text-stone-50">
                    Comma-separated values, .csv only
                  </p>
                </label>
              )}
              <input
                ref={inputRef}
                id="csv-upload"
                type="file"
                accept=".csv"
                onChange={(e) => selectFile(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </div>

            <button
              onClick={handleUpload}
              disabled={!file || loading}
              className="cursor-pointer mt-3 w-full flex items-center justify-center gap-2 rounded-lg bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
            >
              {loading ? (
                <>
                  <LoaderCircle size={16} className="animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  Analyze file
                  <ArrowUpRight size={16} />
                </>
              )}
            </button>

            {error && (
              <p
                role="alert"
                className="mt-3 border-l-2 border-red-600 bg-red-50 py-2 pl-3 pr-2 text-sm text-red-800"
              >
                {error}
              </p>
            )}
          </div>
        </section>

        {/* Results */}
        {data && (
          <section className="mt-20">
            {/* Summary strip */}
            <dl className="grid grid-cols-2 divide-stone-300 border-y border-stone-300 sm:grid-cols-4 sm:divide-x">
              <Stat label="Rows" value={data.row_count.toLocaleString()} />
              <Stat
                label="Columns"
                value={data.column_names.length.toLocaleString()}
              />
              <Stat
                label="Missing cells"
                value={totalMissing.toLocaleString()}
                warn={totalMissing > 0}
              />
              <Stat
                label="Duplicate rows"
                value={data.duplicate_rows.duplicate_count.toLocaleString()}
                note={`${data.duplicate_rows.duplicate_percentage.toFixed(1)}% of rows`}
                warn={data.duplicate_rows.duplicate_count > 0}
              />
            </dl>

            <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-12">
              {/* Column completeness */}
              <div>
                <p className="text-sm font-semibold font-fraunces">
                  Completeness by column
                </p>
                <p className="mt-1 text-sm text-stone-500">
                  Share of values that are empty.
                </p>

                <ul className="mt-5 divide-y divide-stone-200 border-t border-stone-200">
                  {data.column_names.map((col) => {
                    const info = data.missing_values[col];
                    const pct = info?.missing_percentage ?? 0;
                    const count = info?.missing_count ?? 0;

                    return (
                      <li key={col} className="py-3">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="truncate text-sm" title={col}>
                            {col}
                          </span>
                          <span
                            className={`shrink-0 text-xs font-mono ${
                              count > 0 ? "text-amber-700" : "text-stone-400"
                            }`}
                          >
                            {count > 0
                              ? `${count.toLocaleString()} - ${pct.toFixed(1)}%`
                              : "complete"}
                          </span>
                        </div>
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-stone-200">
                          <div
                            className="h-full rounded-full bg-amber-600"
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Preview */}
              <div className="min-w-0">
                <h2 className="text-sm font-semibold font-fraunces">Preview</h2>
                <p className="mt-1 text-sm text-stone-500">
                  First {data.preview.length} rows. Empty cells are shaded.
                </p>

                <div className="mt-5 max-h-136 overflow-auto rounded-lg border border-stone-300 bg-white">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="sticky top-0 z-10 bg-stone-100">
                      <tr>
                        <th className="w-12 border-b border-stone-300 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-600">
                          #
                        </th>
                        {data.column_names.map((col) => (
                          <th
                            key={col}
                            className="whitespace-nowrap border-b border-stone-300 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-stone-600"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.preview.map((row, index) => (
                        <tr
                          key={index}
                          className="border-b border-stone-100 last:border-0 hover:bg-stone-50"
                        >
                          <td className="px-3 py-2.5 text-right font-mono text-xs text-stone-400">
                            {index + 1}
                          </td>
                          {data.column_names.map((col) => {
                            const val = row[col];
                            const empty = val == null || val == "";

                            return (
                              <td
                                key={col}
                                className={`whitespace-nowrap px-4 py-2.5 ${
                                  empty ? "bg-amber-50" : ""
                                }`}
                              >
                                {empty ? (
                                  <span className="font-mono text-xs text-amber-700">
                                    empty
                                  </span>
                                ) : (
                                  String(val)
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  note,
  warn,
}: {
  label: string;
  value: string;
  note?: string;
  warn?: boolean;
}) {
  return (
    <div className="px-0 py-5 sm:px-6 sm:first:pl-0">
      <dt className="text-xs text-stone-500">{label}</dt>
      <dd
        className={`font-mono mt-2 text-3xl tracking-tight ${
          warn ? "text-amber-700" : "text-stone-900"
        }`}
      >
        {value}
      </dd>
      {note && <p className="mt-1 text-xs text-stone-500">{note}</p>}
    </div>
  );
}

export default App;
