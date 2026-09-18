import AppShell from '@/src/App';

// The whole dashboard is one interactive, client-fetched tree (matching
// the original SPA's data flow — everything loads via useEffect + fetch
// against the /api/* route handlers below), so this Server Component's
// only job is to render the Client Component that contains it.
export default function Page() {
  return <AppShell />;
}
