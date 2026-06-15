import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
import { StoresProvider } from "./store/context";
import "./global.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <StoresProvider>
      <App />
    </StoresProvider>
  </React.StrictMode>,
);
