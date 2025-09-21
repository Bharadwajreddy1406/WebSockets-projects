import { Excalidraw } from "@excalidraw/excalidraw";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import "@excalidraw/excalidraw/index.css";
import { useState } from "react";

function ExcalLogger() {
  const [excalidrawAPI, setExcalidrawAPI] = useState<ExcalidrawImperativeAPI | null>(null);

  return (
    <div style={{ height: "100vh", width: "100vw" }}>
      <Excalidraw
        initialData={{}}
        excalidrawAPI={(api) => setExcalidrawAPI(api)}
        onChange={(elements, appState) => {
          console.log("onChange fired!");
          console.log("Elements:", elements);
          console.log("AppState:", appState);
        }}
        onPointerUpdate={(payload) => {
          console.log("onPointerUpdate fired!");
          console.log(payload);
        }}
      />
    </div>
  );
}

export default ExcalLogger;
