import { useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Card, CardContent, Button } from '@nashta-hajj/ui-kit';
import { SharedOriginGuard, useAuthStore } from '@nashta-hajj/shared-types';
import { InfoBox } from '@nashta-hajj/shared-components';
import { apiClient, API } from '@nashta-hajj/shared-api';
import { ErrorBoundary } from '@nashta-hajj/shared-monitoring';

function CrashTest({ shouldCrash }: { shouldCrash: boolean }) {
  if (shouldCrash) throw new Error('Test Sentry Error from ErrorBoundary');
  return null;
}

function Dashboard() {
  const { user } = useAuthStore();
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [shouldCrash, setShouldCrash] = useState(false);

  const fetchMockData = async () => {
    setLoading(true);
    try {
      // 1. Tests @nashta-hajj/shared-api (apiClient)
      // 2. Tests @nashta-hajj/mock-api (MSW intercepts /api/v1/menus)
      const res = await apiClient.get(API.menu.list());
      setApiResponse(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ErrorBoundary
      fallback={
        <div className="p-4 text-red-500 font-medium border border-red-200 bg-red-50 rounded-lg">
          ✅ Monitoring ErrorBoundary caught an error! (@nashta-hajj/shared-monitoring is working)
        </div>
      }
    >
      <CrashTest shouldCrash={shouldCrash} />
      <div className="space-y-6">
        <InfoBox variant="blue" title="Verdaccio Validation Successful!">
          This page proves that all <strong>6 Shared Libraries</strong> are successfully loaded from
          your local Verdaccio registry and functioning correctly in full isolation!
        </InfoBox>

        {/* --- Shared Logic Showcase --- */}
        <Card variant="elevated" className="bg-white">
          <CardContent className="p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
              <h1 className="text-3xl font-bold text-primary-900 mb-2 sm:mb-0">
                Hello from docs-mfe!
              </h1>
              <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-bold rounded-full w-fit">
                Federated & Ready
              </span>
            </div>

            <p className="text-neutral-600 mb-6">
              Welcome, <strong>{user?.name || 'Local Developer'}</strong>! <br />
              <span className="text-sm">
                (This proves <code>@nashta-hajj/shared-types</code> and Zustand singleton are
                working).
              </span>
            </p>

            <div className="flex flex-wrap gap-4 mb-6">
              <Button variant="primary" onClick={fetchMockData} disabled={loading}>
                {loading ? 'Fetching...' : 'Test Shared API & Mock API'}
              </Button>
              <Link to="detail">
                <Button variant="outline">Test Nested Routing</Button>
              </Link>
              <Button variant="danger" onClick={() => setShouldCrash(true)}>
                Trigger ErrorBoundary
              </Button>
            </div>

            {apiResponse && (
              <div className="p-4 bg-neutral-100 rounded-lg overflow-auto border border-neutral-200">
                <p className="text-xs font-bold text-neutral-500 mb-2">
                  Mock API / API Client Response:
                </p>
                <pre className="text-xs text-neutral-800">
                  {JSON.stringify(apiResponse, null, 2)}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>

        {/* --- UI Kit Visual Showcase --- */}
        <Card variant="outlined" className="bg-white">
          <CardContent className="p-8 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-neutral-900 mb-2">🔌 UI Kit Visual Showcase</h2>
              <p className="text-sm text-neutral-500 mb-4">
                If the buttons below are properly styled, it means{' '}
                <code className="bg-neutral-100 px-1 rounded">@nashta-hajj/ui-kit</code> is
                successfully loaded!
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="danger">Danger</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </ErrorBoundary>
  );
}

function Detail() {
  return (
    <Card variant="elevated" className="bg-white">
      <CardContent className="p-8">
        <h1 className="text-2xl font-bold text-neutral-900 mb-2">Detail Page</h1>
        <p className="text-neutral-600 mb-6">
          This page proves that sub-routing inside the MFE works independently of the Shell!
        </p>
        <Link to="..">
          <Button variant="outline">← Back to Dashboard</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export function App() {
  return (
    <SharedOriginGuard>
      <div className="p-8 mx-auto w-full max-w-5xl">
        {/*
          MFE Routing Best Practice: 
          Always use <Routes> for internal navigation. Do NOT wrap this in <BrowserRouter>. 
          The Shell takes care of the <BrowserRouter>.
        */}
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="detail" element={<Detail />} />
        </Routes>
      </div>
    </SharedOriginGuard>
  );
}

export default App;
