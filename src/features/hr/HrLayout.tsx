import { Outlet } from "react-router-dom"
import { ModuleTabs } from "@/components/shared/ModuleTabs"
import { PageHeader } from "@/components/shared/PageHeader"
import { useAuth } from "@/features/auth/AuthContext"

const BASE_TABS = [
  { label: "Overview", to: "/hr", end: true },
  { label: "Employees", to: "/hr/employees" },
  { label: "Onboarding", to: "/hr/onboarding" },
]

export default function HrLayout() {
  const { profile, can } = useAuth()
  const isHead = profile?.role === "department_head"
  const filtered = isHead ? BASE_TABS.filter((t) => t.to !== "/hr") : BASE_TABS
  // The Accounts tab is for the HR Head (and shown read-only to the Admin)
  const tabs = can("user_accounts", "view") ? [...filtered, { label: "Accounts", to: "/hr/accounts" }] : filtered
  return (
    <>
      <PageHeader title="Human Resource" description="Employee files, documents, onboarding, employment history and accounts." />
      <ModuleTabs tabs={tabs} />
      <Outlet />
    </>
  )
}
