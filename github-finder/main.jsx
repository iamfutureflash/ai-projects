import React from "react";
import { createRoot } from "react-dom/client";
import GitHubFinder from "./GitHubFinder.jsx";

const root = createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <GitHubFinder />
  </React.StrictMode>
);