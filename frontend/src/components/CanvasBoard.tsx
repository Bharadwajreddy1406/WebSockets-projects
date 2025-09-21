import { useRef, useEffect, useState } from "react";

interface Stroke {
  points: { x: number; y: number }[];
  color: string;
  thickness: number;
}

interface Props {
  sendStroke: (stroke: Stroke) => void;
  receivedStrokes: Stroke[];
  canvasSettings: { bgColor: string; grid: boolean };
}

export default function CanvasBoard({ sendStroke, receivedStrokes, canvasSettings }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);
  const [color, setColor] = useState("#000000");
  const [thickness, setThickness] = useState(2);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set background
    ctx.fillStyle = canvasSettings.bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    if (canvasSettings.grid) {
      ctx.strokeStyle = "#ccc";
      ctx.lineWidth = 0.5;
      const step = 20;
      for (let x = 0; x < canvas.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }

    // Draw all strokes
    receivedStrokes.forEach((stroke) => {
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.thickness;
      ctx.beginPath();
      stroke.points.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    });
  }, [receivedStrokes, canvasSettings]);

  const startDrawing = (e: React.MouseEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const stroke: Stroke = { points: [{ x, y }], color, thickness };
    setCurrentStroke(stroke);
    setDrawing(true);
  };

  const draw = (e: React.MouseEvent) => {
    if (!drawing || !currentStroke) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCurrentStroke({
      ...currentStroke,
      points: [...currentStroke.points, { x, y }],
    });
  };

  const endDrawing = () => {
    if (currentStroke) sendStroke(currentStroke);
    setCurrentStroke(null);
    setDrawing(false);
  };

  return (
    <div className="relative w-full h-full">
      {/* Color & Thickness */}
      <div className="absolute top-2 left-2 flex gap-2 z-10">
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
        <input type="number" min={1} max={10} value={thickness} onChange={(e) => setThickness(Number(e.target.value))} />
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-full"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={endDrawing}
        onMouseLeave={endDrawing}
      />
    </div>
  );
}
