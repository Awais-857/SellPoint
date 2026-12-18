import React, { Suspense } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { IS_DEMO_MODE } from './config/appConfig';
import { DemoProvider } from './demo/DemoProvider';

import './App.css';
import './demo/demoDesignSystem.css';

const ApiRoutes = React.lazy(() => import('./app/routes/ApiRoutes'));
const DemoRoutes = React.lazy(() => import('./app/routes/DemoRoutes'));

function App() {
  if (IS_DEMO_MODE) {
    return (
      <BrowserRouter>
        <DemoProvider>
          <div className="App">
            <Suspense
              fallback={
                <div className="route-loading" role="status" aria-live="polite">
                  Loading page...
                </div>
              }
            >
              <DemoRoutes />
            </Suspense>
          </div>
        </DemoProvider>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <div className="App">
        <Suspense
          fallback={
            <div className="route-loading" role="status" aria-live="polite">
              Loading page...
            </div>
          }
        >
          <ApiRoutes />
        </Suspense>
      </div>
    </BrowserRouter>
  );
}

export default App;
