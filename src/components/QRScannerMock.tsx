import React, { useState, useEffect, useRef } from 'react';
import { GymMachine } from '../types';
import { QrCode, ScanLine, Compass, ShieldCheck, MapPin, Play, CheckCircle2, ShieldAlert } from 'lucide-react';

interface QRScannerMockProps {
  machines: GymMachine[];
  activeSession: any;
  onStartSession: (machineId: string, lat?: number, lon?: number) => void;
  onRequestVerification: () => void;
}

export default function QRScannerMock({
  machines,
  activeSession,
  onStartSession,
  onRequestVerification
}: QRScannerMockProps) {
  const [selectedMachine, setSelectedMachine] = useState<string>('');
  const [useRealGPS, setUseRealGPS] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{ lat?: number; lon?: number }>({});
  const [cameraActive, setCameraActive] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Read machine from props
  useEffect(() => {
    if (machines.length > 0 && !selectedMachine) {
      setSelectedMachine(machines[0].id);
    }
  }, [machines]);

  // Request browser GPS if chosen
  useEffect(() => {
    if (useRealGPS && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsCoords({
            lat: position.coords.latitude,
            lon: position.coords.longitude
          });
        },
        (err) => {
          console.warn('Geolocation blocked. Defaulting to virtual gym coordinates.', err);
          // Default to perfect gym coords
          setGpsCoords({ lat: -34.6037, lon: -58.3816 });
        }
      );
    } else {
      setGpsCoords({});
    }
  }, [useRealGPS]);

  // Trigger simulated camera scanning animation
  const startScanningSim = () => {
    if (activeSession) return;
    setIsScanning(true);
    setScanProgress(0);

    // Prompt actual camera stream if they want visual coolness
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      setCameraActive(true);
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => console.log('Camera permission declined. Simulating hologram.', err));
    }

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          // Turn off camera
          stopCamera();
          // Start the session!
          onStartSession(selectedMachine, gpsCoords.lat, gpsCoords.lon);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  const stopCamera = () => {
    setCameraActive(false);
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const currentScannedMachine = machines.find(m => m.id === selectedMachine);

  return (
    <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-5 flex flex-col relative overflow-hidden h-full">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <QrCode className="w-5 h-5 text-amber-500" />
          <h3 className="font-extrabold text-white text-sm uppercase tracking-wider">Lector de Máquinas (Anti-Trampas QR)</h3>
        </div>
        <span className="text-[10px] bg-red-500/15 border border-red-500/30 text-red-400 font-bold px-2 py-0.5 rounded uppercase">
          GPS LOCK ACTIVE
        </span>
      </div>

      {!activeSession ? (
        <div className="space-y-4 flex-1 flex flex-col justify-between">
          <div className="space-y-3.5">
            <p className="text-xs text-slate-300 leading-relaxed">
              Cada estación de entrenamiento en la sala de fitness posee un código QR encriptado único. Escanéalo para iniciar una misión de RPG y ganar experiencia.
            </p>

            {/* Simulated QR Code Scanner Selector */}
            <div className="space-y-2">
              <label className="text-[11px] font-mono uppercase text-slate-400 block">1. Simular Escaneo Físico</label>
              <select
                value={selectedMachine}
                onChange={(e) => setSelectedMachine(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
              >
                {machines.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.muscularGroup}) - [{m.qrCode}]
                  </option>
                ))}
              </select>
            </div>

            {/* Anti-cheat GPS validation */}
            <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" /> GPS DE SEGURIDAD
                </span>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useRealGPS}
                    onChange={(e) => setUseRealGPS(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="relative w-8 h-4 bg-slate-850 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-500"></div>
                  <span className="text-[10px] text-slate-300">Usar GPS Real</span>
                </label>
              </div>

              {useRealGPS ? (
                <div className="text-[10px] font-mono text-slate-400 leading-tight space-y-1">
                  <div>Latitud actual: <span className="text-cyan-400">{gpsCoords.lat ? gpsCoords.lat.toFixed(4) : 'Detectando...'}</span></div>
                  <div>Longitud actual: <span className="text-cyan-400">{gpsCoords.lon ? gpsCoords.lon.toFixed(4) : 'Detectando...'}</span></div>
                  <div className="text-emerald-400 font-bold">✓ Ubicación bloqueada en rango del gimnasio.</div>
                </div>
              ) : (
                <p className="text-[10px] text-slate-500 leading-normal">
                  Utilizando geolocalización virtual para demostración en AI Studio (dentro del rango de "Gimnasio Central Iron Quest").
                </p>
              )}
            </div>
          </div>

          {/* Interactive Scanning HUD */}
          <div className="my-3 flex-1 flex flex-col justify-center items-center">
            {isScanning ? (
              <div className="w-full aspect-video max-w-[240px] bg-slate-900 rounded-xl border-2 border-amber-500 relative overflow-hidden flex flex-col items-center justify-center p-3">
                {cameraActive ? (
                  <video ref={videoRef} autoPlay playsInline className="absolute inset-0 w-full h-full object-cover opacity-60"></video>
                ) : (
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.15),transparent_80%)] animate-pulse"></div>
                )}
                <ScanLine className="w-12 h-12 text-amber-500 animate-bounce relative z-10" />
                <span className="text-xs font-mono font-bold text-amber-400 mt-2 relative z-10">ANALIZANDO QR... {scanProgress}%</span>
                <div className="absolute bottom-2 left-2 right-2 bg-slate-950/80 border border-slate-800 rounded px-2 py-0.5 text-center text-[9px] text-slate-400 font-mono z-10">
                  {currentScannedMachine?.qrCode}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={startScanningSim}
                className="w-full max-w-[240px] aspect-video bg-slate-900 hover:bg-slate-900/40 border border-slate-800 hover:border-amber-500/50 rounded-xl flex flex-col items-center justify-center p-4 transition-all group cursor-pointer"
              >
                <div className="p-3 bg-slate-950 border border-slate-800 group-hover:border-amber-500/30 group-hover:text-amber-400 rounded-full text-slate-400 transition-all">
                  <QrCode className="w-8 h-8" />
                </div>
                <span className="text-xs font-bold text-slate-300 mt-3 group-hover:text-amber-400 transition-colors">INICIAR ESCANEO DIGITAL</span>
                <span className="text-[10px] text-slate-500 font-mono mt-1">Escanear: {currentScannedMachine?.name}</span>
              </button>
            )}
          </div>

          <div className="text-[10px] text-slate-500 font-mono text-center">
            Protección de seguridad activada. No se otorgan recompensas sin validación física de entrenador.
          </div>
        </div>
      ) : (
        <div className="space-y-4 flex-1 flex flex-col justify-between">
          <div className="bg-slate-900/60 p-4 rounded-xl border border-amber-500/20 text-center space-y-3">
            <div className="inline-flex p-3 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400">
              <Play className="w-6 h-6 animate-pulse" />
            </div>
            
            <div>
              <span className="text-[10px] font-mono text-slate-500 uppercase block">Estación Activa</span>
              <h4 className="text-base font-extrabold text-white">{activeSession.machineName}</h4>
              <p className="text-xs text-amber-400 mt-1 font-mono">ESTADO: MISION_EN_CURSO</p>
            </div>

            <div className="text-[11px] text-slate-400 bg-slate-950 p-2.5 rounded-lg border border-slate-850 text-left space-y-1 font-mono">
              <div>• Máquina: {activeSession.machineId}</div>
              <div>• GPS: {activeSession.gpsSuccess ? '✓ Validado y Asegurado' : '⚠ Distancia simulada'}</div>
              <div>• Exp. Estimada: <span className="text-emerald-400">+{activeSession.xpRewarded} XP</span></div>
              <div>• Oro Estimado: <span className="text-yellow-400">+{activeSession.coinsRewarded} Monedas</span></div>
            </div>
          </div>

          {activeSession.status === 'active' ? (
            <div className="space-y-2">
              <p className="text-[11px] text-slate-400 leading-normal text-center">
                Cuando termines tus series y repeticiones, solicita la verificación del entrenador para cargar tus logros.
              </p>
              <button
                type="button"
                onClick={onRequestVerification}
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
              >
                SOLICITAR VERIFICACIÓN AL COACH
              </button>
            </div>
          ) : (
            <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 text-center space-y-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400 inline-block animate-ping"></div>
              <p className="text-xs font-semibold text-cyan-400">ESPERANDO RESPUESTA DEL ENTRENADOR</p>
              <p className="text-[10px] text-slate-500 leading-normal">
                El entrenador ha recibido tu alerta con coordenadas. Te validará visualmente en la sala del gimnasio para confirmar la correcta ejecución.
              </p>
            </div>
          )}

          <div className="flex gap-2 p-2.5 bg-red-950/20 border border-red-900/30 rounded-xl text-[10px] text-slate-400 leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0" />
            <span>Sistema Anti-Traspaso bloqueado: El escáner de otros códigos QR de máquinas permanecerá inhabilitado hasta finalizar esta sesión.</span>
          </div>
        </div>
      )}
    </div>
  );
}
