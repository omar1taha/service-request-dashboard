import { AppHeader } from "@/components/app-header";
import { RequestDashboard } from "@/components/requests/request-dashboard";
import { requirePageUser } from "@/server/page-auth";

export default async function DashboardPage({ searchParams }: PageProps<"/">) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(await searchParams)) {
    if (Array.isArray(value)) {
      value.forEach((item) => query.append(name, item));
    } else if (value !== undefined) {
      query.append(name, value);
    }
  }
  const user = await requirePageUser(`/?${query}`);

  return (
    <>
      <AppHeader initialUser={user} />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <RequestDashboard />
      </main>
    </>
  );
}
