import { useEffect, useState } from "react"
import { Calendar, Check, CheckCheck, Layers, ListFilter, X } from "lucide-react"
import { toast } from "sonner"
import { ConfirmDialog } from "@/components/shared/ConfirmDialog"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { FormDialog } from "@/components/shared/FormDialog"
import { FormField, inputClass } from "@/components/shared/FormParts"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth/AuthContext"
import { friendlyError } from "@/lib/errors"
import { formatDate, num, peso } from "@/lib/format"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { ApprovalBadge, type ApprovalStatus } from "./ApprovalBadge"
import { APPROVALS_CHANGED } from "./usePendingCount"

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>
type Flat = Record<string, string | number> & { _id: string; _by: string; _status: ApprovalStatus; _note: string | null }
export type ApprovalModule = "finance" | "inventory" | "sales"

interface Col { key: string; header: string; money?: boolean; right?: boolean }
interface Cfg {
  title: string
  table: "financial_entries" | "inventory_movements" | "sales_transactions"
  select: string
  columns: Col[]
  flatten: (r: Row) => Record<string, string | number>
}

interface DailyBatch {
  transaction_date: string
  pending_count: number
  total_quantity: number
  total_amount: number
}

const one = (x: any) => (Array.isArray(x) ? x[0] : x)
const nice = (s: string) => s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())

const CONFIGS: Record<ApprovalModule, Cfg> = {
  finance: {
    title: "Financial entries",
    table: "financial_entries",
    select: "entry_no, entry_date, entry_type, category, description, amount",
    columns: [
      { key: "no", header: "Entry no." },
      { key: "date", header: "Date" },
      { key: "type", header: "Type" },
      { key: "category", header: "Category" },
      { key: "amount", header: "Amount", money: true, right: true },
    ],
    flatten: (r) => ({
      no: r.entry_no, date: formatDate(r.entry_date), type: nice(r.entry_type), category: r.category, amount: Number(r.amount),
    }),
  },
  inventory: {
    title: "Stock movements",
    table: "inventory_movements",
    select: "movement_date, movement_type, quantity, reference_no, remarks, products(name, sku), warehouses(name)",
    columns: [
      { key: "date", header: "Date" },
      { key: "product", header: "Product" },
      { key: "warehouse", header: "Warehouse" },
      { key: "type", header: "Type" },
      { key: "quantity", header: "Quantity", right: true },
      { key: "reference", header: "Reference" },
    ],
    flatten: (r) => ({
      date: formatDate(r.movement_date), product: one(r.products)?.name ?? "", warehouse: one(r.warehouses)?.name ?? "",
      type: nice(r.movement_type), quantity: Number(r.quantity), reference: r.reference_no ?? "",
    }),
  },
  sales: {
    title: "Sales transactions",
    table: "sales_transactions",
    select: "transaction_no, transaction_date, quantity, amount, products(name), customers(full_name)",
    columns: [
      { key: "no", header: "Transaction no." },
      { key: "date", header: "Date" },
      { key: "product", header: "Product" },
      { key: "customer", header: "Customer" },
      { key: "quantity", header: "Qty", right: true },
      { key: "amount", header: "Amount", money: true, right: true },
    ],
    flatten: (r) => ({
      no: r.transaction_no, date: formatDate(r.transaction_date), product: one(r.products)?.name ?? "",
      customer: one(r.customers)?.full_name ?? "", quantity: Number(r.quantity), amount: Number(r.amount),
    }),
  },
}

const PAGE_SIZE = 10

export default function ApprovalsPage({ module }: { module: ApprovalModule }) {
  const cfg = CONFIGS[module]
  const { profile, can } = useAuth()
  const canReview = profile?.role === "department_head" && can(cfg.table, "update")

  // For sales, allow batch approval by day so heads don't need to approve 1,000 transactions one-by-one
  const [salesViewMode, setSalesViewMode] = useState<"batch" | "individual">(module === "sales" ? "batch" : "individual")
  const [batches, setBatches] = useState<DailyBatch[]>([])
  const [loadingBatches, setLoadingBatches] = useState(false)
  const [filterDate, setFilterDate] = useState<string | null>(null)

  const [approveBatch, setApproveBatch] = useState<DailyBatch | null>(null)
  const [rejectBatch, setRejectBatch] = useState<DailyBatch | null>(null)
  const [batchNote, setBatchNote] = useState("")

  const [status, setStatus] = useState<"pending" | "rejected">("pending")
  const [page, setPage] = useState(1)
  const [rows, setRows] = useState<Flat[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [names, setNames] = useState<Record<string, string>>({})

  const [approveRow, setApproveRow] = useState<Flat | null>(null)
  const [rejectRow, setRejectRow] = useState<Flat | null>(null)
  const [note, setNote] = useState("")
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    supabase.rpc("area_user_names").then(({ data }) => {
      const map: Record<string, string> = {}
      for (const r of (data ?? []) as { user_id: string; full_name: string }[]) map[r.user_id] = r.full_name
      setNames(map)
    })
  }, [])

  // Load daily batches for sales
  useEffect(() => {
    if (module !== "sales") return
    setLoadingBatches(true)
    supabase.rpc("sales_pending_by_day").then(({ data, error: e }) => {
      setLoadingBatches(false)
      if (e) {
        console.error("Could not load sales pending batches:", e)
      } else {
        setBatches((data ?? []) as DailyBatch[])
      }
    })
  }, [module, refreshKey])

  useEffect(() => {
    let on = true
    setLoading(true)
    const start = (page - 1) * PAGE_SIZE
    let query: any = supabase
      .from(cfg.table)
      .select(`${cfg.select}, id, created_by, created_at, approval_status, review_note`, { count: "exact" })
      .eq("approval_status", status)

    if (module === "sales" && filterDate) {
      query = query.eq("transaction_date", filterDate)
    }

    query = query.order("created_at", { ascending: false }).range(start, start + PAGE_SIZE - 1)

    query.then(({ data, error: e, count }: any) => {
      if (!on) return
      if (e) setError(friendlyError(e))
      else {
        setError(null)
        setTotal(count ?? 0)
        setRows(
          ((data ?? []) as Row[]).map((r) => ({
            ...cfg.flatten(r),
            _id: r.id, _by: r.created_by ?? "", _status: r.approval_status, _note: r.review_note,
            _at: new Date(r.created_at).toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" }),
          })) as Flat[],
        )
      }
      setLoading(false)
    })
    return () => {
      on = false
    }
  }, [cfg, status, page, refreshKey, module, filterDate])

  async function decide(row: Flat, decision: "approve" | "reject", reason: string | null) {
    setSaving(true)
    const { error: e } = await supabase.rpc("review_record", {
      p_table: cfg.table, p_id: row._id, p_decision: decision, p_note: reason,
    })
    setSaving(false)
    if (e) {
      return e.code === "P0001" ? setFormError(e.message) : setFormError(friendlyError(e))
    }
    toast.success(decision === "approve" ? "Approved." : "Rejected.")
    window.dispatchEvent(new Event(APPROVALS_CHANGED))
    setApproveRow(null)
    setRejectRow(null)
    setRefreshKey((k) => k + 1)
  }

  async function decideDailyBatch(batch: DailyBatch, decision: "approve" | "reject", reason: string | null) {
    setSaving(true)
    const { data: count, error: e } = await supabase.rpc("review_sales_day", {
      p_date: batch.transaction_date,
      p_decision: decision,
      p_note: reason,
    })
    setSaving(false)
    if (e) {
      return e.code === "P0001" ? setFormError(e.message) : setFormError(friendlyError(e))
    }
    toast.success(
      decision === "approve"
        ? `Successfully approved ${num(count ?? batch.pending_count)} transactions for ${formatDate(batch.transaction_date)}.`
        : `Rejected daily batch for ${formatDate(batch.transaction_date)}.`,
    )
    window.dispatchEvent(new Event(APPROVALS_CHANGED))
    setApproveBatch(null)
    setRejectBatch(null)
    setBatchNote("")
    setRefreshKey((k) => k + 1)
  }

  const columns: Column<Flat>[] = [
    ...cfg.columns.map<Column<Flat>>((c) => ({
      header: c.header,
      className: c.right ? "text-right" : undefined,
      cell: (r) => (c.money ? peso(Number(r[c.key])) : String(r[c.key] ?? "—")),
    })),
    {
      header: "Submitted by",
      cell: (r) => (
        <div className="text-sm">
          <div>{names[r._by] ?? "Unknown"}</div>
          <div className="text-xs text-neutral-500">{String((r as any)._at ?? "")}</div>
        </div>
      ),
    },
    { header: "Status", cell: (r) => <ApprovalBadge status={r._status} note={r._note} /> },
    {
      header: "",
      className: "w-28 text-right",
      cell: (r) =>
        canReview && r._status === "pending" ? (
          <div className="flex justify-end gap-1">
            <button aria-label="Approve" title="Approve" onClick={() => { setFormError(null); setApproveRow(r) }}
              className="rounded-md p-1.5 text-green-700 hover:bg-green-50">
              <Check className="h-4 w-4" />
            </button>
            <button aria-label="Reject" title="Reject" onClick={() => { setNote(""); setFormError(null); setRejectRow(r) }}
              className="rounded-md p-1.5 text-red-600 hover:bg-red-50">
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null,
    },
  ]

  return (
    <>
      <p className="mb-3 text-xs text-neutral-500">
        {cfg.title} submitted by Staff wait here for a decision. Approved records count in the Overview and reports
        {module === "inventory" ? " and move stock" : ""}. A rejected record goes back to the author with your reason.
        {!canReview && " You can view the queue; only a Department Head can decide."}
      </p>

      {/* Sales module: Toggle between Daily Settlement and Individual line items */}
      {module === "sales" && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3 shadow-xs">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={salesViewMode === "batch" ? "default" : "outline"}
              onClick={() => { setSalesViewMode("batch"); setFilterDate(null); setPage(1) }}
              className="gap-1.5"
            >
              <Calendar className="h-4 w-4" />
              Daily Batch Settlement
              {batches.length > 0 && (
                <span className="ml-1 rounded-full bg-white/20 px-2 py-0.2 text-xs font-semibold">
                  {batches.length} {batches.length === 1 ? "day" : "days"}
                </span>
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={salesViewMode === "individual" ? "default" : "outline"}
              onClick={() => { setSalesViewMode("individual"); setPage(1) }}
              className="gap-1.5"
            >
              <ListFilter className="h-4 w-4" />
              Individual Transactions
              {filterDate && (
                <span className="ml-1 text-xs text-muted-foreground">({formatDate(filterDate)})</span>
              )}
            </Button>
          </div>

          {filterDate && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setFilterDate(null)}
              className="text-xs text-brand hover:underline"
            >
              Clear date filter
            </Button>
          )}
        </div>
      )}

      {/* Daily Batch View for Sales */}
      {module === "sales" && salesViewMode === "batch" ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-3.5 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/20 dark:text-blue-200">
            <p className="font-semibold flex items-center gap-1.5 mb-0.5">
              <Layers className="h-4 w-4" />
              End-of-Day (EOD) Batch Approval
            </p>
            <p>
              In high-volume retail cashier operations, thousands of POS transactions occur daily. Instead of approving transactions individually, the Sales Department Head can verify and approve an entire calendar day’s register settlement in a single action.
            </p>
          </div>

          {loadingBatches ? (
            <p className="py-8 text-center text-sm text-muted-foreground">Loading pending daily sales batches...</p>
          ) : batches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
              <CheckCheck className="mx-auto h-8 w-8 text-emerald-600 mb-2" />
              <p className="font-medium text-foreground">All sales transactions are up to date</p>
              <p className="mt-1 text-xs">There are no pending sales batches waiting for daily settlement.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
              <table className="w-full text-xs">
                <thead className="bg-muted text-left text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Sales Date</th>
                    <th className="px-4 py-2.5 font-medium text-right">Pending Transactions</th>
                    <th className="px-4 py-2.5 font-medium text-right">Total Units Sold</th>
                    <th className="px-4 py-2.5 font-medium text-right">Total Daily Amount</th>
                    <th className="px-4 py-2.5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {batches.map((b) => (
                    <tr key={b.transaction_date} className="hover:bg-muted/40 transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground">
                        {formatDate(b.transaction_date)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-amber-700 dark:text-amber-400">
                        {num(b.pending_count)} records
                      </td>
                      <td className="px-4 py-3 text-right text-muted-foreground">
                        {num(b.total_quantity)} pcs
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-foreground">
                        {peso(Number(b.total_amount))}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setFilterDate(b.transaction_date)
                              setSalesViewMode("individual")
                              setPage(1)
                            }}
                            className="h-7 text-xs"
                          >
                            Inspect Rows
                          </Button>
                          {canReview && (
                            <>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => { setFormError(null); setApproveBatch(b) }}
                                className="h-7 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                              >
                                <CheckCheck className="h-3.5 w-3.5" /> Approve Day
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => { setBatchNote(""); setFormError(null); setRejectBatch(b) }}
                                className="h-7 gap-1 text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200 text-xs"
                              >
                                <X className="h-3.5 w-3.5" /> Reject Day
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Individual List View */
        <>
          <div className="mb-4 flex items-center justify-between gap-3">
            <select aria-label="Status" value={status} className={cn(inputClass, "w-auto")}
              onChange={(e) => { setStatus(e.target.value as "pending" | "rejected"); setPage(1) }}>
              <option value="pending">Status: Pending approval</option>
              <option value="rejected">Status: Rejected</option>
            </select>
          </div>

          <DataTable columns={columns} rows={rows} rowKey={(r) => r._id} loading={loading} error={error}
            page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
        </>
      )}

      {/* Individual record approval dialog */}
      <ConfirmDialog
        open={approveRow !== null}
        title="Approve this record?"
        message={`It will be counted in the Overview and reports${module === "inventory" ? ", and the stock balance will change" : ""}.${formError ? ` ${formError}` : ""}`}
        confirmLabel={saving ? "Approving..." : "Approve"}
        onCancel={() => setApproveRow(null)}
        onConfirm={() => approveRow && decide(approveRow, "approve", null)}
      />

      {/* Individual record rejection dialog */}
      <FormDialog open={rejectRow !== null} title="Reject this record" onClose={() => setRejectRow(null)}
        onSubmit={() => rejectRow && decide(rejectRow, "reject", note)} submitting={saving} error={formError}
        submitLabel="Reject">
        <FormField label="Reason (shown to the author)" required>
          <textarea className={cn(inputClass, "min-h-24")} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="What needs to be corrected?" />
        </FormField>
      </FormDialog>

      {/* Daily batch approval dialog */}
      <ConfirmDialog
        open={approveBatch !== null}
        title={`Approve daily sales settlement for ${approveBatch ? formatDate(approveBatch.transaction_date) : ""}?`}
        message={`This will approve all ${approveBatch ? num(approveBatch.pending_count) : 0} pending cashier sales transactions totaling ${approveBatch ? peso(Number(approveBatch.total_amount)) : "₱0.00"} in a single batch settlement. Approved records will immediately count in sales performance and inventory deductions.${formError ? ` ${formError}` : ""}`}
        confirmLabel={saving ? "Approving Batch..." : "Approve Day's Settlement"}
        onCancel={() => setApproveBatch(null)}
        onConfirm={() => approveBatch && decideDailyBatch(approveBatch, "approve", null)}
      />

      {/* Daily batch rejection dialog */}
      <FormDialog
        open={rejectBatch !== null}
        title={`Reject daily sales batch for ${rejectBatch ? formatDate(rejectBatch.transaction_date) : ""}`}
        onClose={() => setRejectBatch(null)}
        onSubmit={() => rejectBatch && decideDailyBatch(rejectBatch, "reject", batchNote)}
        submitting={saving}
        error={formError}
        submitLabel="Reject Batch"
      >
        <p className="mb-3 text-xs text-muted-foreground">
          This will reject all {rejectBatch ? num(rejectBatch.pending_count) : 0} transactions for this day and return them to the author with your reason.
        </p>
        <FormField label="Rejection reason / Audit discrepancy note" required>
          <textarea
            className={cn(inputClass, "min-h-24")}
            value={batchNote}
            onChange={(e) => setBatchNote(e.target.value)}
            placeholder="e.g., Register drawer cash reconciliation variance; please audit terminal 3 sales lines"
          />
        </FormField>
      </FormDialog>
    </>
  )
}
