
import React from 'react';
import { DownloadStep } from '../types';

interface PipelineHUDProps {
  steps: DownloadStep[];
  nodeName: string;
  onClose: () => void;
}

const PipelineHUD: React.FC<PipelineHUDProps> = ({ steps, nodeName, onClose }) => {
  const isFailed = steps.some(s => s.status === 'failed');
  const isComplete = steps.every(s => s.status === 'completed');

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-[2rem] p-10 shadow-[0_0_100px_rgba(0,0,0,0.8)] relative overflow-hidden">
        {/* Background glow */}
        <div className={`absolute -top-24 -right-24 w-64 h-64 blur-[100px] rounded-full opacity-20 ${isFailed ? 'bg-rose-500' : 'bg-orange-500'}`}></div>

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Bridge Pull Pipeline</h2>
              <p className="text-slate-500 text-[11px] font-mono mt-1 uppercase tracking-widest">Asset: {nodeName}</p>
            </div>
            {(isComplete || isFailed) && (
              <button onClick={onClose} className="text-slate-500 hover:text-white p-2">
                <i className="fa-solid fa-xmark text-lg"></i>
              </button>
            )}
          </div>

          <div className="space-y-6">
            {steps.map((step, idx) => (
              <div key={step.id} className="relative">
                {idx !== steps.length - 1 && (
                  <div className={`absolute left-4 top-8 w-px h-6 bg-slate-800 transition-colors ${step.status === 'completed' ? 'bg-orange-500' : ''}`}></div>
                )}
                <div className="flex items-start gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-500 ${
                    step.status === 'completed' ? 'bg-orange-600 border-orange-500 text-white shadow-[0_0_15px_rgba(249,115,22,0.4)]' :
                    step.status === 'failed' ? 'bg-rose-600 border-rose-500 text-white shadow-[0_0_15px_rgba(225,29,72,0.4)]' :
                    step.status === 'processing' ? 'bg-slate-800 border-orange-500 animate-pulse text-orange-500' :
                    'bg-slate-900 border-slate-800 text-slate-700'
                  }`}>
                    {step.status === 'completed' ? <i className="fa-solid fa-check text-xs"></i> :
                     step.status === 'failed' ? <i className="fa-solid fa-bolt-lightning text-xs"></i> :
                     step.status === 'processing' ? <i className="fa-solid fa-circle-notch animate-spin text-xs"></i> :
                     <span className="text-[10px] font-bold">{idx + 1}</span>}
                  </div>
                  <div className="flex-1 pt-1">
                    <div className="flex items-center justify-between">
                      <h4 className={`text-xs font-bold uppercase tracking-widest ${
                        step.status === 'completed' ? 'text-slate-200' : 
                        step.status === 'failed' ? 'text-rose-400' : 
                        step.status === 'processing' ? 'text-orange-400' : 'text-slate-600'
                      }`}>
                        {step.label}
                      </h4>
                      <span className="text-[9px] font-mono text-slate-700">{step.status.toUpperCase()}</span>
                    </div>
                    {step.message && (
                      <p className={`text-[10px] mt-2 p-3 rounded-xl border leading-relaxed animate-slide-up ${
                        step.status === 'failed' ? 'bg-rose-500/10 border-rose-500/20 text-rose-300' : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}>
                        {step.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {isFailed && (
            <div className="mt-10 p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-4">
              <i className="fa-solid fa-triangle-exclamation text-rose-500 text-xl"></i>
              <div>
                <h5 className="text-xs font-bold text-rose-400 uppercase tracking-widest">Honest Diagnostic</h5>
                <p className="text-[10px] text-rose-200/60 mt-1">The path is currently blocked by your organization's IAM policies. A physical bridge is impossible until service roles are updated.</p>
              </div>
            </div>
          )}

          {isComplete && (
            <div className="mt-10 text-center">
              <button onClick={onClose} className="bg-orange-600 hover:bg-orange-500 text-white px-8 py-3 rounded-2xl text-xs font-bold uppercase tracking-widest shadow-xl shadow-orange-900/40 transition-all active:scale-95">
                Complete Handshake
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PipelineHUD;
