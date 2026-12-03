import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Eraser,
  PaintBucket,
  Paintbrush,
  RotateCcw,
  Send,
  Undo2,
  Upload,
  UserRound,
} from 'lucide-react';
import {
  PARTD_STUDENT_SPRITES,
  type PartDScenario,
} from '../../data/longnoseQuizData';
import { resolveAssetUrl } from '../../utils/assetUrl';

export type StudentGender = 'boy' | 'girl';

interface PartDSelfieDrawProps {
  scenario: PartDScenario;
  gender: StudentGender;
  onChangeGender: (g: StudentGender) => void;
  feelingAnswer: string;
  onChangeFeelingAnswer: (val: string) => void;
  compositeImageDataUrl: string;
  onChangeCompositeImage: (dataUrl: string) => void;
  isSubmitting: boolean;
  onSubmitQuiz: () => void;
}

const PEN_COLORS = [
  { id: 'ink', hex: '#18181b', label: 'Black Ink' },
  { id: 'brown', hex: '#78350f', label: 'Brown Hair' },
  { id: 'peach', hex: '#fdba74', label: 'Peach Skin' },
  { id: 'red', hex: '#dc2626', label: 'Red' },
  { id: 'blue', hex: '#1d4ed8', label: 'Blue' },
  { id: 'yellow', hex: '#eab308', label: 'Yellow' },
];

type DrawTool = 'pen' | 'bucket' | 'eraser';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function floodFillCanvas(
  canvas: HTMLCanvasElement,
  startX: number,
  startY: number,
  fillHex: string
): boolean {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  const w = canvas.width;
  const h = canvas.height;
  const sx = Math.max(0, Math.min(w - 1, Math.round(startX)));
  const sy = Math.max(0, Math.min(h - 1, Math.round(startY)));

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const startIdx = (sy * w + sx) * 4;
  const sr = data[startIdx];
  const sg = data[startIdx + 1];
  const sb = data[startIdx + 2];
  const sa = data[startIdx + 3];
  const [fr, fg, fb] = hexToRgb(fillHex);

  if (
    sa > 240 &&
    Math.abs(sr - fr) < 12 &&
    Math.abs(sg - fg) < 12 &&
    Math.abs(sb - fb) < 12
  ) {
    return false;
  }

  const startTransparent = sa < 25;
  const visited = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let top = 0;
  stack[top++] = sy * w + sx;
  visited[sy * w + sx] = 1;

  const matches = (p: number) => {
    const i = p * 4;
    const a = data[i + 3];
    if (startTransparent) return a < 170;
    const diff =
      Math.abs(data[i] - sr) +
      Math.abs(data[i + 1] - sg) +
      Math.abs(data[i + 2] - sb) +
      Math.abs(a - sa);
    return diff <= 95;
  };

  while (top > 0) {
    const p = stack[--top];
    const i = p * 4;
    data[i] = fr;
    data[i + 1] = fg;
    data[i + 2] = fb;
    data[i + 3] = 255;

    const x = p % w;
    const y = (p - x) / w;
    if (x > 0 && !visited[p - 1] && matches(p - 1)) {
      visited[p - 1] = 1;
      stack[top++] = p - 1;
    }
    if (x < w - 1 && !visited[p + 1] && matches(p + 1)) {
      visited[p + 1] = 1;
      stack[top++] = p + 1;
    }
    if (y > 0 && !visited[p - w] && matches(p - w)) {
      visited[p - w] = 1;
      stack[top++] = p - w;
    }
    if (y < h - 1 && !visited[p + w] && matches(p + w)) {
      visited[p + w] = 1;
      stack[top++] = p + w;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return true;
}

export function PartDSelfieDraw({
  scenario,
  gender,
  onChangeGender,
  feelingAnswer,
  onChangeFeelingAnswer,
  compositeImageDataUrl,
  onChangeCompositeImage,
  isSubmitting,
  onSubmitQuiz,
}: PartDSelfieDrawProps) {
  const [faceMode, setFaceMode] = useState<'draw' | 'camera'>('draw');
  const [penColor, setPenColor] = useState('#18181b');
  const [drawTool, setDrawTool] = useState<DrawTool>('pen');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [selfieDataUrl, setSelfieDataUrl] = useState<string | null>(null);
  const [headScale, setHeadScale] = useState(1);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);

  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawHistoryRef = useRef<ImageData[]>([]);
  const compositeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const activeSprite = PARTD_STUDENT_SPRITES[gender];
  const activeHeadSlot = activeSprite.headSlot;

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setBgImage(img);
    };
    img.onerror = () => {
      if (!cancelled) setBgImage(null);
    };
    img.src = resolveAssetUrl(activeSprite.image);
    return () => {
      cancelled = true;
    };
  }, [activeSprite.image]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const renderCompositeScene = useCallback(() => {
    const canvas = compositeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    const drawAll = (selfieImg: HTMLImageElement | null) => {
      ctx.clearRect(0, 0, W, H);

      if (bgImage) {
        ctx.drawImage(bgImage, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#faf9f5';
        ctx.fillRect(0, 0, W, H);
      }

      // Comic frame border
      ctx.save();
      ctx.strokeStyle = '#231a14';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, W - 4, H - 4);
      ctx.restore();

      const cx = activeHeadSlot.cx * W;
      const cy = activeHeadSlot.cy * H;
      const baseRadius = activeHeadSlot.r * W * headScale;
      const rx = baseRadius * 1.05;
      const ry = baseRadius * 1.18;

      if (faceMode === 'camera' && selfieImg) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        const boxW = rx * 2;
        const boxH = ry * 2;
        const imgAspect = selfieImg.width / Math.max(1, selfieImg.height);
        const boxAspect = boxW / boxH;
        let dw = boxW;
        let dh = boxH;
        if (imgAspect > boxAspect) {
          dw = boxH * imgAspect;
        } else {
          dh = boxW / imgAspect;
        }
        const drawY = cy - ry - (dh - boxH) * 0.2;
        ctx.drawImage(selfieImg, cx - dw / 2, drawY, dw, dh);
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = '#231a14';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (faceMode === 'draw' && drawCanvasRef.current) {
        ctx.drawImage(
          drawCanvasRef.current,
          cx - rx * 1.25,
          cy - ry * 1.25,
          rx * 2.5,
          ry * 2.5
        );
      }

      // Speech Bubble
      const bubbleX = 28;
      const bubbleY = 36;
      const bubbleW = 412;
      const isStudentSpeaking = scenario.speaker === 'student';
      const bubbleH = isStudentSpeaking ? 136 : 162;

      ctx.save();
      ctx.fillStyle = 'rgba(35, 26, 20, 0.14)';
      ctx.beginPath();
      ctx.roundRect(bubbleX + 5, bubbleY + 5, bubbleW, bubbleH, 20);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#231a14';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(bubbleX, bubbleY, bubbleW, bubbleH, 20);
      ctx.fill();
      ctx.stroke();

      if (isStudentSpeaking) {
        const tailTipX = Math.max(bubbleX + bubbleW + 24, cx - rx - 14);
        const tailTipY = cy + 6;
        const anchorTopY = Math.max(
          bubbleY + 26,
          Math.min(bubbleY + bubbleH - 42, tailTipY - 12)
        );
        ctx.beginPath();
        ctx.moveTo(bubbleX + bubbleW - 2, anchorTopY);
        ctx.lineTo(tailTipX, tailTipY);
        ctx.lineTo(bubbleX + bubbleW - 2, anchorTopY + 24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bubbleX + bubbleW - 6, anchorTopY + 2, 8, 20);
      } else {
        const anchorX = bubbleX + 54;
        ctx.beginPath();
        ctx.moveTo(anchorX, bubbleY + bubbleH - 2);
        ctx.lineTo(bubbleX + 20, bubbleY + bubbleH + 34);
        ctx.lineTo(anchorX + 24, bubbleY + bubbleH - 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(anchorX + 2, bubbleY + bubbleH - 6, 20, 8);
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      let textStartY = bubbleY + bubbleH / 2;
      if (!isStudentSpeaking) {
        ctx.fillStyle = '#534235';
        ctx.font = 'bold 20px Georgia, serif';
        ctx.fillText(
          scenario.speakerLabel.toUpperCase() + ':',
          bubbleX + bubbleW / 2,
          bubbleY + 32
        );
        textStartY = bubbleY + 98;
      }

      ctx.fillStyle = '#231a14';
      ctx.font = 'bold 28px Georgia, serif';
      const words = scenario.speechText.split(' ');
      const lines: string[] = [];
      let current = '';
      for (const w of words) {
        if ((current + ' ' + w).trim().length <= 24) {
          current = (current + ' ' + w).trim();
        } else {
          if (current) lines.push(current);
          current = w;
        }
      }
      if (current) lines.push(current);

      const lineHeight = 34;
      const firstLineY = textStartY - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, idx) => {
        ctx.fillText(line, bubbleX + bubbleW / 2, firstLineY + idx * lineHeight);
      });
      ctx.restore();

      onChangeCompositeImage(canvas.toDataURL('image/jpeg', 0.86));
    };

    if (faceMode === 'camera' && selfieDataUrl) {
      const img = new Image();
      img.onload = () => drawAll(img);
      img.src = selfieDataUrl;
    } else {
      drawAll(null);
    }
  }, [
    activeHeadSlot.cx,
    activeHeadSlot.cy,
    activeHeadSlot.r,
    bgImage,
    faceMode,
    headScale,
    onChangeCompositeImage,
    scenario.speaker,
    scenario.speakerLabel,
    scenario.speechText,
    selfieDataUrl,
  ]);

  useEffect(() => {
    renderCompositeScene();
  }, [renderCompositeScene]);

  const pushHistorySnapshot = useCallback(() => {
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const snap = ctx.getImageData(0, 0, canvas.width, canvas.height);
    drawHistoryRef.current = [...drawHistoryRef.current.slice(-14), snap];
    setCanUndo(true);
  }, []);

  const clearDrawCanvas = useCallback(() => {
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawHistoryRef.current = [];
    setCanUndo(false);
    setHasDrawn(false);
    renderCompositeScene();
  }, [renderCompositeScene]);

  const handleUndoDraw = () => {
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || drawHistoryRef.current.length === 0) return;
    const prev = drawHistoryRef.current[drawHistoryRef.current.length - 1];
    drawHistoryRef.current = drawHistoryRef.current.slice(0, -1);
    ctx.putImageData(prev, 0, 0);
    setCanUndo(drawHistoryRef.current.length > 0);
    const hasPixels = prev.data.some((val, idx) => idx % 4 === 3 && val > 0);
    setHasDrawn(hasPixels);
    renderCompositeScene();
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDrawDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const pt = getCanvasPoint(e);
    pushHistorySnapshot();

    if (drawTool === 'bucket') {
      const filled = floodFillCanvas(canvas, pt.x, pt.y, penColor);
      if (filled) {
        setHasDrawn(true);
        renderCompositeScene();
      }
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = pt;
    setHasDrawn(true);
  };

  const handleDrawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current || drawTool === 'bucket') {
      return;
    }
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const pt = getCanvasPoint(e);
    if (drawTool === 'eraser') {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.strokeStyle = penColor;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    lastPointRef.current = pt;
  };

  const handleDrawUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    renderCompositeScene();
  };

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera is unavailable here. Use Upload Photo or Draw Your Face instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setCameraError('Could not access camera. You can upload a photo or draw your face.');
    }
  };

  const snapSelfie = () => {
    const video = videoRef.current;
    if (!video) return;
    const temp = document.createElement('canvas');
    temp.width = 400;
    temp.height = 440;
    const ctx = temp.getContext('2d');
    if (!ctx) return;
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const targetAspect = 400 / 440;
    const cropH = Math.min(vh, vw / targetAspect);
    const cropW = cropH * targetAspect;
    const sx = Math.max(0, (vw - cropW) / 2);
    const sy = Math.max(0, (vh - cropH) * 0.25);
    ctx.translate(400, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, cropW, cropH, 0, 0, 400, 440);
    setSelfieDataUrl(temp.toDataURL('image/jpeg', 0.88));
    stopCamera();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelfieDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const hasFaceContent =
    (faceMode === 'draw' && hasDrawn) ||
    (faceMode === 'camera' && Boolean(selfieDataUrl));
  const canFinish =
    hasFaceContent && feelingAnswer.trim().length > 0 && !isSubmitting;

  return (
    <div className="space-y-6">
      <div className="border-b-2 border-[#e6d3ad] pb-4 space-y-1">
        <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-[#8c621b] m-0">
          Part 4 of 4 (Part D) · 2 Marks (Checked Personally by Teacher)
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#231a14] m-0">
          Show how you feel in the comic, then write the feeling!
        </h2>
        <p className="text-sm text-[#534235] m-0">
          Draw your face or take a selfie to match the speech bubble, then type how you feel in the box below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Uniform Toggle + Draw/Camera Controls */}
        <div className="lg:col-span-5 bg-[#fffdf7] border-2 border-[#231a14] rounded-xl p-4 sm:p-5 space-y-4 shadow-[3px_4px_0_rgba(35,26,20,0.12)]">
          {/* Boy / Girl toggle */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#e6d3ad]">
            <span className="font-display text-xs font-bold uppercase tracking-[0.06em] text-[#534235] flex items-center gap-1.5">
              <UserRound className="w-4 h-4" />
              Character
            </span>
            <div className="flex gap-2">
              {(['boy', 'girl'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => onChangeGender(g)}
                  className={`px-3.5 py-1.5 rounded-lg border-2 border-[#231a14] font-display text-xs font-bold capitalize cursor-pointer transition-colors ${
                    gender === g
                      ? 'bg-[#2e5d5e] text-[#fffaf0]'
                      : 'bg-[#f3e8cf] text-[#231a14] hover:bg-[#ebd18d]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Draw vs Camera Tabs */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                setFaceMode('draw');
              }}
              className={`py-2 px-3 rounded-lg border-2 border-[#231a14] font-display text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                faceMode === 'draw'
                  ? 'bg-[#231a14] text-[#faf4e6]'
                  : 'bg-[#f3e8cf] text-[#231a14] hover:bg-[#ebd18d]'
              }`}
            >
              <Paintbrush className="w-3.5 h-3.5" />
              Draw Face
            </button>
            <button
              type="button"
              onClick={() => setFaceMode('camera')}
              className={`py-2 px-3 rounded-lg border-2 border-[#231a14] font-display text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                faceMode === 'camera'
                  ? 'bg-[#231a14] text-[#faf4e6]'
                  : 'bg-[#f3e8cf] text-[#231a14] hover:bg-[#ebd18d]'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              Take Selfie
            </button>
          </div>

          {faceMode === 'draw' ? (
            <div className="space-y-3">
              {/* Tools */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDrawTool('pen')}
                    title="Pen"
                    className={`px-2.5 py-1.5 rounded-lg border-2 border-[#231a14] text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      drawTool === 'pen'
                        ? 'bg-[#2e5d5e] text-[#fffaf0]'
                        : 'bg-[#f3e8cf] text-[#231a14]'
                    }`}
                  >
                    <Paintbrush className="w-3.5 h-3.5" />
                    Pen
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawTool('bucket')}
                    title="Fill"
                    className={`px-2.5 py-1.5 rounded-lg border-2 border-[#231a14] text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      drawTool === 'bucket'
                        ? 'bg-[#2e5d5e] text-[#fffaf0]'
                        : 'bg-[#f3e8cf] text-[#231a14]'
                    }`}
                  >
                    <PaintBucket className="w-3.5 h-3.5" />
                    Fill
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawTool('eraser')}
                    title="Eraser"
                    className={`px-2.5 py-1.5 rounded-lg border-2 border-[#231a14] text-xs font-bold flex items-center gap-1 cursor-pointer ${
                      drawTool === 'eraser'
                        ? 'bg-[#2e5d5e] text-[#fffaf0]'
                        : 'bg-[#f3e8cf] text-[#231a14]'
                    }`}
                  >
                    <Eraser className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!canUndo}
                    onClick={handleUndoDraw}
                    title="Undo"
                    className="p-1.5 rounded-lg border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] disabled:opacity-40 cursor-pointer"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={clearDrawCanvas}
                    title="Clear drawing"
                    className="p-1.5 rounded-lg border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Colors */}
              <div className="flex items-center gap-2">
                {PEN_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    aria-label={c.label}
                    onClick={() => {
                      setPenColor(c.hex);
                      if (drawTool === 'eraser') setDrawTool('pen');
                    }}
                    style={{ backgroundColor: c.hex }}
                    className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                      penColor === c.hex && drawTool !== 'eraser'
                        ? 'border-[#231a14] scale-115 ring-2 ring-[#c49234]'
                        : 'border-[#231a14]/50'
                    }`}
                  />
                ))}
              </div>

              {/* Drawing Pad */}
              <div className="relative aspect-square max-w-[280px] mx-auto rounded-xl border-2 border-[#231a14] bg-white overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 rounded-full border-2 border-dashed border-[#c49234]/60"
                />
                <canvas
                  ref={drawCanvasRef}
                  width={320}
                  height={320}
                  onPointerDown={handleDrawDown}
                  onPointerMove={handleDrawMove}
                  onPointerUp={handleDrawUp}
                  onPointerCancel={handleDrawUp}
                  className="relative z-10 w-full h-full touch-none cursor-crosshair block"
                />
              </div>
              <p className="text-xs text-center text-[#534235] m-0">
                Draw your head, hair, and facial expression inside the dashed guide!
              </p>
            </div>
          ) : (
            <div className="space-y-3 text-center">
              {cameraActive ? (
                <div className="space-y-3">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full max-w-[260px] mx-auto aspect-square object-cover rounded-xl border-2 border-[#231a14] scale-x-[-1]"
                  />
                  <button
                    type="button"
                    onClick={snapSelfie}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg border-2 border-[#231a14] bg-[#2e5d5e] hover:bg-[#23494a] text-[#fffaf0] font-display text-sm font-bold cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    Snap Photo
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {selfieDataUrl ? (
                    <div className="w-52 h-56 mx-auto rounded-full border-2 border-[#231a14] overflow-hidden bg-white">
                      <img
                        src={selfieDataUrl}
                        alt="Captured student selfie"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-52 h-56 mx-auto rounded-full bg-[#faf4e6] border-2 border-dashed border-[#8c621b] flex flex-col items-center justify-center p-4 text-[#534235] text-xs font-semibold">
                      <Camera className="w-8 h-8 mb-2 text-[#231a14]" />
                      <span>Keep your whole head &amp; hair inside the frame!</span>
                    </div>
                  )}

                  {cameraError && (
                    <p className="text-xs text-[#872b33] font-bold m-0">
                      {cameraError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={startCamera}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 border-[#231a14] bg-[#231a14] text-[#faf4e6] font-display text-xs font-bold cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {selfieDataUrl ? 'Retake Selfie' : 'Open Camera'}
                    </button>
                    <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        capture="user"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Head Size Slider */}
          <div className="pt-3 border-t border-[#e6d3ad] flex items-center justify-between gap-3">
            <label
              htmlFor="head-size-slider"
              className="font-display text-xs font-bold text-[#231a14] whitespace-nowrap"
            >
              Head Size: {Math.round(headScale * 100)}%
            </label>
            <input
              id="head-size-slider"
              type="range"
              min="0.8"
              max="1.35"
              step="0.05"
              value={headScale}
              onChange={(e) => setHeadScale(parseFloat(e.target.value))}
              className="w-full accent-[#2e5d5e] cursor-pointer"
            />
          </div>
        </div>

        {/* Right: Live Comic Preview + Feeling Input */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-[#fffdf7] border-2 border-[#231a14] rounded-xl p-3 sm:p-4 shadow-[3px_4px_0_rgba(35,26,20,0.12)]">
            <div className="font-display text-xs font-bold text-[#534235] mb-2 flex items-center justify-between">
              <span>Your Comic Picture Preview</span>
              <span className="capitalize">{gender} Uniform</span>
            </div>
            <canvas
              ref={compositeCanvasRef}
              width={800}
              height={600}
              className="w-full h-auto rounded-lg border-2 border-[#231a14] bg-[#faf9f5] block"
            />
            {compositeImageDataUrl && <span className="sr-only">Preview ready</span>}
          </div>

          <div className="bg-[#fffdf7] border-2 border-[#231a14] rounded-xl p-5 space-y-4 shadow-[3px_4px_0_rgba(35,26,20,0.12)]">
            <label
              htmlFor="part-d-feeling"
              className="block font-display text-lg font-bold text-[#231a14]"
            >
              Complete your answer:
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display text-2xl font-bold text-[#231a14]">
                I feel
              </span>
              <input
                id="part-d-feeling"
                type="text"
                value={feelingAnswer}
                onChange={(e) => onChangeFeelingAnswer(e.target.value)}
                placeholder="type feeling..."
                autoComplete="off"
                spellCheck={false}
                className="flex-1 min-w-[180px] px-4 py-2 text-xl font-display font-bold text-[#2e5d5e] bg-[#faf4e6] border-2 border-[#231a14] rounded-lg outline-none focus:ring-3 focus:ring-[#c49234]/40"
              />
              <span className="font-display text-2xl font-bold text-[#231a14]">
                .
              </span>
            </div>

            <p className="text-xs text-[#534235] m-0">
              Type how you feel — no word bank, spell it carefully!
            </p>

            <div className="pt-3 border-t border-[#e6d3ad] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#534235]">
                {hasFaceContent ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#2c6e49]" />
                    <span className="text-[#1d4d32] font-semibold">
                      Face added to comic
                    </span>
                  </>
                ) : (
                  <span>Please draw your face or take a selfie first</span>
                )}
              </div>

              <button
                type="button"
                onClick={onSubmitQuiz}
                disabled={!canFinish}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-[2.5px] border-[#231a14] bg-gradient-to-b from-[#a6343e] to-[#872b33] hover:brightness-105 text-[#fffaf0] font-display text-base font-bold shadow-[0_4px_0_#231a14] disabled:bg-[#8a7f76] disabled:from-[#8a7f76] disabled:to-[#7a7068] disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer transition-all"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Sending to Google Drive...'
                    : 'Finished! Submit Quiz'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
