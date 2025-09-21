import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
// import Excal from "./components/Excalidraw.tsx";
import Chat_App from "./chat_app_components/App.tsx";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    {/* <Excal /> */}
  </StrictMode>
);
