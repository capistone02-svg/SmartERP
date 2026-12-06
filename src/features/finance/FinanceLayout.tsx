import { Outlet } from "react-router-dom"
import { ModuleTabs } from "@/components/shared/ModuleTabs"
import { PageHeader } from "@/components/shared/PageHeader"
import { usePendingCount } from "@/features/approvals/usePendingCount"
import { useAuth } from "@/features/auth/AuthContext"

const BASE_TABS = [
  { label: "Overview", to: "/finance", end: true },
  { label: "Entries", to: "/finance/entries" },
]

export default function FinanceLayout() {
  const { profile } = useAuth()
  const isHead = profile?.role === "department_head"
  // Department Heads decide on submissions; Admin can look at the queue.
  const sees = isHead || profile?.role === "admin"
  const pending = usePendingCount("financial_entries", sees)
  const filtered = isHead ? BASE_TABS.filter((t) => t.to !== "/finance") : BASE_TABS
  const TABS = sees
    ? [...filtered, { label: pending > 0 ? `Approvals (${pending})` : "Approvals", to: "/finance/approvals" }]
    : filtered
  return (
    <>
      <PageHeader title="Finance and Accounting" description="Revenue and expense entries and financial summaries." />
      <ModuleTabs tabs={TABS} />
      <Outlet />
    </>
  )
}