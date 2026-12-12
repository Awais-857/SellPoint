import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { IS_DEMO_MODE } from './config/appConfig';
import { DemoProvider } from './demo/DemoProvider';
import ApiRoutes from './app/routes/ApiRoutes';
import DemoRoutes from './app/routes/DemoRoutes';

import './App.css';
import './demo/demoDesignSystem.css';

function App() {
  if (IS_DEMO_MODE) {
    return (
      <BrowserRouter>
        <DemoProvider>
          <div className="App">
            <DemoRoutes />
          </div>
        </DemoProvider>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <div className="App">
        <ApiRoutes />
      </div>
    </BrowserRouter>
  );
}

export default App;
