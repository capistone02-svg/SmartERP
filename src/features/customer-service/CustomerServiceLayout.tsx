import { Outlet } from "react-router-dom"
import { ModuleTabs } from "@/components/shared/ModuleTabs"
import { PageHeader } from "@/components/shared/PageHeader"
import { useAuth } from "@/features/auth/AuthContext"
import { KIND_LIST } from "./caseConfig"

const TABS = [
  { label: "Overview", to: "/customer-service", end: true },
  ...KIND_LIST.map((k) => ({ label: k.plural, to: `/customer-service/${k.path}` })),
  { label: "All cases", to: "/customer-service/cases" },
]

export default function CustomerServiceLayout() {
  const { profile } = useAuth()
  const isHead = profile?.role === "department_head"
  const tabs = isHead ? TABS.filter((t) => t.to !== "/customer-service") : TABS
  return (
    <>
      <PageHeader title="Customer Service" description="Complaints, refunds and returns, product inquiries and feedback." />
      <ModuleTabs tabs={tabs} />
      <Outlet />
    </>
  )
}
