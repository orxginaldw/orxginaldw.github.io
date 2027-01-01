import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Shell from "./Shell";
import { BillingSkeleton, CreateSkeleton, DownloadsSkeleton, HomeSkeleton, SettingsSkeleton } from "./skeletons";
import "./global.css";

const HomePage = lazy(() => import("./pages/HomePage"));
const InstancesPage = lazy(() => import("./pages/InstancesPage"));
const CreatePage = lazy(() => import("./pages/CreatePage"));
const DownloadsPage = lazy(() => import("./pages/DownloadsPage"));
const DocsPage = lazy(() => import("./pages/DocsPage"));
const BillingPage = lazy(() => import("./pages/BillingPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const ChimePage = lazy(() => import("./pages/ChimePage"));

window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  location.reload();
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Suspense fallback={<DownloadsSkeleton />}><DownloadsPage /></Suspense>} />
          <Route path="dashboard" element={<Suspense fallback={<HomeSkeleton />}><HomePage /></Suspense>} />
          <Route path="instances" element={<Suspense fallback={null}><InstancesPage /></Suspense>} />
          <Route path="create" element={<Suspense fallback={<CreateSkeleton />}><CreatePage /></Suspense>} />
          <Route path="docs" element={<Suspense fallback={<main className="docs-content"><div className="grid min-h-[40vh] place-items-center"><Loader2 size={22} className="animate-spin text-primary" /></div></main>}><DocsPage /></Suspense>} />
          <Route path="billing" element={<Suspense fallback={<BillingSkeleton />}><BillingPage /></Suspense>} />
          <Route path="settings" element={<Suspense fallback={<SettingsSkeleton />}><SettingsPage /></Suspense>} />
          <Route path="chime" element={<Suspense fallback={null}><ChimePage /></Suspense>} />
          <Route path="login" element={null} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
