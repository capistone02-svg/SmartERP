import { useState, type ReactNode } from "react"
import { KeyRound, Pencil, Plus, Search, ShieldCheck } from "lucide-react"
import { toast } from "sonner"
import { DataTable, type Column } from "@/components/shared/DataTable"
import { FormDialog } from "@/components/shared/FormDialog"
import { FormField, inputClass } from "@/components/shared/FormParts"
import { StatusPill } from "@/components/shared/StatusPill"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth/AuthContext"
import { useDebounced } from "@/hooks/useDebounced"
import { usePagedQuery } from "@/hooks/usePagedQuery"
import { callAccountFunction, randomPassword } from "@/lib/adminApi"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { AREA_LABEL, ROLE_LABEL, type AppRole, type FunctionalArea } from "@/types"

interface UserRow {
  id: string
  employee_no: string
  email: string
  full_name: string
  role: AppRole
  functional_area: FunctionalArea | null
  is_active: boolean
}

interface EmployeeItem {
  id: string
  employee_no: string
  first_name: string
  last_name: string
  position: string
  functional_area: FunctionalArea
  profile_id?: string
  current_role?: AppRole
}

const ALL_ROLES = (Object.keys(ROLE_LABEL) as AppRole[]).map((v) => ({ value: v, label: ROLE_LABEL[v] }))
const AREAS = (Object.keys(AREA_LABEL) as FunctionalArea[]).map((v) => ({ value: v, label: AREA_LABEL[v] }))

function Sel({ value, onChange, options, placeholder }: {
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  placeholder?: string
}): ReactNode {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  )
}

export default function UsersPage() {
  const { profile } = useAuth()
  const [searchInput, setSearchInput] = useState("")
  const search = useDebounced(searchInput, 300)
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [page, setPage] = useState(1)
  const [refreshKey, setRefreshKey] = useState(0)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Add / Promote Admin Modal
  const [addOpen, setAddOpen] = useState(false)
  const [employees, setEmployees] = useState<EmployeeItem[]>([])
  const [selectedEmpId, setSelectedEmpId] = useState("")
  const [adminPassword, setAdminPassword] = useState("")
  const [addedPw, setAddedPw] = useState<string | null>(null)
  const [promoteNotice, setPromoteNotice] = useState<string | null>(null)

  // Edit / Promote User Modal
  const [editRow, setEditRow] = useState<UserRow | null>(null)
  const [edit, setEdit] = useState({ full_name: "", role: "staff", functional_area: "", is_active: "true" })

  // Reset password
  const [resetRow, setResetRow] = useState<UserRow | null>(null)
  const [newPw, setNewPw] = useState("")
  const [resetDone, setResetDone] = useState<string | null>(null)

  const { rows, total, loading, error } = usePagedQuery<UserRow>({
    table: "profiles",
    select: "id, employee_no, email, full_name, role, functional_area, is_active",
    searchColumns: ["employee_no", "full_name"], search, eq: filters,
    orderBy: "full_name", page, pageSize: 10, refreshKey,
  })

  const refresh = () => setRefreshKey((k) => k + 1)

  // Load employee directory when opening the Admin creation dialog
  async function openAddAdmin() {
    setSelectedEmpId("")
    setAdminPassword(randomPassword())
    setAddedPw(null)
    setPromoteNotice(null)
    setFormError(null)
    setAddOpen(true)

    const [empRes, profRes] = await Promise.all([
      supabase
        .from("employees")
        .select("id, employee_no, first_name, last_name, position, functional_area")
        .is("deleted_at", null)
        .order("first_name"),
      supabase
        .from("profiles")
        .select("id, employee_no, role"),
    ])

    if (empRes.data) {
      const profMap = new Map((profRes.data ?? []).map((p) => [p.employee_no, p]))
      const list: EmployeeItem[] = (empRes.data as { id: string; employee_no: string; first_name: string; last_name: string; position: string; functional_area: FunctionalArea }[]).map((e) => {
        const prof = profMap.get(e.employee_no)
        return {
          ...e,
          profile_id: prof?.id,
          current_role: prof?.role as AppRole | undefined,
        }
      })
      setEmployees(list)
    }
  }

  const selectedEmployee = employees.find((e) => e.id === selectedEmpId)

  async function submitAddAdmin() {
    if (!selectedEmployee) return setFormError("Please select an employee to assign as Administrator.")
    setSaving(true)
    setFormError(null)

    // If employee already has an account, promote them
    if (selectedEmployee.profile_id) {
      const err = await callAccountFunction({
        action: "promote",
        user_id: selectedEmployee.profile_id,
        role: "admin",
      })
      setSaving(false)
      if (err) return setFormError(err)
      toast.success(`${selectedEmployee.first_name} ${selectedEmployee.last_name} promoted to System Administrator.`)
      setPromoteNotice(`${selectedEmployee.first_name} ${selectedEmployee.last_name} is now a System Administrator. Their employment history and permissions have been updated.`)
      refresh()
      return
    }

    // Otherwise, create a new administrator account
    if (adminPassword.length < 8) {
      setSaving(false)
      return setFormError("The password must be at least 8 characters.")
    }

    const err = await callAccountFunction({
      action: "create",
      role: "admin",
      employee_no: selectedEmployee.employee_no,
      full_name: `${selectedEmployee.first_name} ${selectedEmployee.last_name}`,
      password: adminPassword,
    })
    setSaving(false)
    if (err) return setFormError(err)
    setAddedPw(adminPassword)
    refresh()
  }

  async function submitEdit() {
    if (!editRow) return
    const isTargetAdmin = edit.role === "admin"
    if (!isTargetAdmin && !edit.functional_area) return setFormError("Choose a functional area.")
    setSaving(true)
    setFormError(null)

    // Use promote action to update both profile and employee position (triggers history log)
    const err = await callAccountFunction({
      action: "promote",
      user_id: editRow.id,
      role: edit.role,
      functional_area: isTargetAdmin ? null : edit.functional_area,
    })
    if (err) {
      setSaving(false)
      return setFormError(err)
    }

    // Update is_active in profiles if changed
    await supabase.from("profiles").update({ is_active: edit.is_active === "true" }).eq("id", editRow.id)

    setSaving(false)
    toast.success("Account and employment history updated.")
    setEditRow(null)
    refresh()
  }

  async function submitReset() {
    if (!resetRow) return
    if (newPw.length < 8) return setFormError("The password must be at least 8 characters.")
    setSaving(true)
    const err = await callAccountFunction({ action: "reset_password", user_id: resetRow.id, password: newPw })
    setSaving(false)
    if (err) return setFormError(err)
    setResetDone(newPw)
  }

  const columns: Column<UserRow>[] = [
    { header: "Employee ID", cell: (r) => r.employee_no },
    { header: "Name", cell: (r) => <span className="font-medium">{r.full_name}</span> },
    { header: "Role", cell: (r) => ROLE_LABEL[r.role] },
    { header: "Functional area", cell: (r) => (r.functional_area ? AREA_LABEL[r.functional_area] : "System-wide") },
    { header: "Status", cell: (r) => <StatusPill label={r.is_active ? "active" : "inactive"} tone={r.is_active ? "green" : "gray"} /> },
    {
      header: "",
      className: "w-24 text-right",
      cell: (r) =>
        r.id === profile?.id ? null : (
          <div className="flex justify-end gap-1">
            <button
              aria-label="Edit"
              title="Edit / Promote role"
              onClick={() => {
                setEdit({
                  full_name: r.full_name,
                  role: r.role,
                  functional_area: r.functional_area ?? "",
                  is_active: String(r.is_active),
                })
                setFormError(null)
                setEditRow(r)
              }}
              className="rounded-md p-1.5 text-neutral-500 hover:bg-[#eef6fd] hover:text-[#0e63a6]"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              aria-label="Reset password"
              title="Reset password"
              onClick={() => {
                setNewPw(randomPassword())
                setResetDone(null)
                setFormError(null)
                setResetRow(r)
              }}
              className="rounded-md p-1.5 text-neutral-500 hover:bg-[#eef6fd] hover:text-[#0e63a6]"
            >
              <KeyRound className="h-4 w-4" />
            </button>
          </div>
        ),
    },
  ]

  return (
    <>
      <p className="mb-3 text-xs text-neutral-500">
        Administrator accounts are managed strictly here. You can choose any employee to promote to System Administrator
        or Department Head, deactivate accounts, and manage system access. Any promotion is recorded automatically in the employee's career timeline.
      </p>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input value={searchInput} placeholder="Search users..." className={cn(inputClass, "pl-9")}
            onChange={(e) => { setSearchInput(e.target.value); setPage(1) }} />
        </div>
        <select aria-label="Role" value={filters.role ?? ""} className={cn(inputClass, "w-auto")}
          onChange={(e) => { setFilters((f) => ({ ...f, role: e.target.value })); setPage(1) }}>
          <option value="">Role: All</option>
          {ALL_ROLES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select aria-label="Status" value={filters.is_active ?? ""} className={cn(inputClass, "w-auto")}
          onChange={(e) => { setFilters((f) => ({ ...f, is_active: e.target.value })); setPage(1) }}>
          <option value="">Status: All</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <Button className="ml-auto bg-[#0e63a6] text-white hover:bg-[#0b5189]" onClick={openAddAdmin}>
          <Plus className="mr-1 h-4 w-4" /> Add Admin
        </Button>
      </div>

      <DataTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} error={error}
        page={page} pageSize={10} total={total} onPageChange={setPage} />

      {/* Add / Promote Admin Dialog */}
      <FormDialog
        open={addOpen}
        title={addedPw ? "Administrator Account Created" : promoteNotice ? "Promotion Complete" : "Assign System Administrator"}
        onClose={() => setAddOpen(false)}
        onSubmit={addedPw || promoteNotice ? () => setAddOpen(false) : submitAddAdmin}
        submitting={saving}
        error={formError}
        submitLabel={addedPw || promoteNotice ? "Done" : selectedEmployee?.profile_id ? "Promote to Admin" : "Create Admin Account"}
      >
        {promoteNotice ? (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-emerald-700 dark:text-emerald-400 font-medium">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              <p>{promoteNotice}</p>
            </div>
          </div>
        ) : addedPw ? (
          <div className="space-y-2 text-sm">
            <p>Administrator account created for <b>{selectedEmployee?.first_name} {selectedEmployee?.last_name}</b> ({selectedEmployee?.employee_no}).</p>
            <p className="text-muted-foreground">Share this temporary password securely. They must change it upon initial login:</p>
            <p className="rounded-xl bg-muted p-3 font-mono text-base font-semibold text-foreground">{addedPw}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <FormField label="Choose Employee from Directory" required>
              <select
                className={inputClass}
                value={selectedEmpId}
                onChange={(e) => setSelectedEmpId(e.target.value)}
              >
                <option value="">Select an employee...</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.first_name} {emp.last_name} ({emp.employee_no}) — {emp.position} · {emp.functional_area ? AREA_LABEL[emp.functional_area] : "System-wide"}
                  </option>
                ))}
              </select>
            </FormField>

            {selectedEmployee && (
              <div className="rounded-2xl border border-border bg-muted/40 p-3 text-xs space-y-1.5">
                <p><b>Name:</b> {selectedEmployee.first_name} {selectedEmployee.last_name}</p>
                <p><b>Employee ID:</b> <span className="font-mono">{selectedEmployee.employee_no}</span></p>
                <p><b>Current Department:</b> {selectedEmployee.functional_area ? AREA_LABEL[selectedEmployee.functional_area] : "System-wide"}</p>
                <p><b>Current Position:</b> {selectedEmployee.position}</p>
                <p><b>Account Status:</b> {selectedEmployee.profile_id ? (
                  <span className="text-brand font-medium">Has existing account ({ROLE_LABEL[selectedEmployee.current_role ?? "staff"]}) — will be promoted to Administrator</span>
                ) : (
                  <span className="text-amber-600 font-medium">No account yet — a new Administrator account will be created</span>
                )}</p>
              </div>
            )}

            {selectedEmployee && !selectedEmployee.profile_id && (
              <FormField label="Temporary Password" required>
                <div className="flex gap-2">
                  <input
                    className={inputClass}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAdminPassword(randomPassword())}
                  >
                    Generate
                  </Button>
                </div>
              </FormField>
            )}
          </div>
        )}
      </FormDialog>

      {/* Edit / Promote User Dialog */}
      <FormDialog
        open={editRow !== null}
        title={`Edit User / Promote Role: ${editRow?.full_name ?? ""}`}
        onClose={() => setEditRow(null)}
        onSubmit={submitEdit}
        submitting={saving}
        error={formError}
        submitLabel="Save & Update History"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <p className="text-sm sm:col-span-2">
            <span className="text-neutral-500">Employee:</span>{" "}
            <span className="font-medium">{editRow?.full_name}</span> ({editRow?.employee_no})
          </p>

          <FormField label="System Role" required className={edit.role === "admin" ? "sm:col-span-2" : ""}>
            <Sel
              value={edit.role}
              options={ALL_ROLES}
              onChange={(v) => setEdit({ ...edit, role: v })}
            />
          </FormField>

          {edit.role !== "admin" && (
            <FormField label="Department / Functional Area" required>
              <Sel
                value={edit.functional_area}
                options={AREAS}
                placeholder="Select department..."
                onChange={(v) => setEdit({ ...edit, functional_area: v })}
              />
            </FormField>
          )}

          <FormField label="Account Status" required className="sm:col-span-2">
            <Sel
              value={edit.is_active}
              onChange={(v) => setEdit({ ...edit, is_active: v })}
              options={[
                { value: "true", label: "Active" },
                { value: "false", label: "Inactive (deactivated)" },
              ]}
            />
          </FormField>

          <p className="text-xs text-muted-foreground sm:col-span-2">
            Promoting or changing roles automatically updates the employee's job title in HR and logs a career history event in their profile.
          </p>
        </div>
      </FormDialog>

      {/* Reset Password Dialog */}
      <FormDialog
        open={resetRow !== null}
        title={`Reset password${resetRow ? ` for ${resetRow.full_name}` : ""}`}
        onClose={() => setResetRow(null)}
        onSubmit={resetDone ? () => setResetRow(null) : submitReset}
        submitting={saving}
        error={formError}
        submitLabel={resetDone ? "Done" : "Reset password"}
      >
        {resetDone ? (
          <div className="space-y-2 text-sm">
            <p>Password reset. Share this temporary password securely. The user must change it at the next sign-in.</p>
            <p className="rounded-md bg-[#f6f9fe] p-3 font-mono text-base">{resetDone}</p>
          </div>
        ) : (
          <FormField label="New temporary password" required>
            <div className="flex gap-2">
              <input className={inputClass} value={newPw} onChange={(e) => setNewPw(e.target.value)} />
              <Button type="button" variant="outline" onClick={() => setNewPw(randomPassword())}>Generate</Button>
            </div>
          </FormField>
        )}
      </FormDialog>
    </>
  )
}
