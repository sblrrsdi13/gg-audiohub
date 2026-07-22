"use client";

import { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

export interface AudioSettingsValues {
  speed: number;
  amplify: number;
  maxDuration: number;
}

interface AudioSettingsProps {
  values: AudioSettingsValues;
  onChange: (values: AudioSettingsValues) => void;
  onConvert: () => void;
  isConverting?: boolean;
  canConvert?: boolean;
}

const PRESETS = [
  { id: "lambat", label: "Lambat", speed: 2.1, amplify: -2, maxDuration: 400 },
  { id: "default", label: "Default", speed: 2.3, amplify: -4, maxDuration: 400 },
  { id: "cepat", label: "Cepat", speed: 2.5, amplify: -6, maxDuration: 400 },
  { id: "lebih-cepat", label: "Lebih Cepat", speed: 2.7, amplify: -8, maxDuration: 400 },
  { id: "ultra", label: "Ultra", speed: 2.9, amplify: -10, maxDuration: 400 },
];

export function AudioSettings({ values, onChange, onConvert, isConverting, canConvert }: AudioSettingsProps) {
  // Determine if current values match a preset exactly
  const activePresetId = PRESETS.find(p => p.speed === values.speed)?.id || "";

  const handlePresetClick = (preset: typeof PRESETS[0]) => {
    onChange({
      speed: preset.speed,
      amplify: preset.amplify,
      maxDuration: preset.maxDuration,
    });
  };

  return (
    <div className="space-y-6">
      <Accordion type="single" collapsible defaultValue="advanced" className="w-full">
        <AccordionItem value="advanced" className="rounded-xl bg-card overflow-hidden border-transparent">
          <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Settings className="h-4 w-4" />
              Advanced Settings (Speed: {values.speed}x, Amplify: {values.amplify} dB, Max: {values.maxDuration}s)
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-6 py-6 bg-card">
            <div className="space-y-8">
              {/* Presets */}
              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-200">Preset</label>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((preset) => {
                    const isActive = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handlePresetClick(preset)}
                        className={`px-4 py-1.5 rounded-full text-sm transition-all flex items-center gap-1.5 border
                          ${isActive 
                            ? 'bg-primary text-primary-foreground font-medium border-transparent' 
                            : 'bg-transparent text-muted-foreground border-border hover:border-foreground/50'
                          }`}
                      >
                        {isActive && (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill={isActive ? "currentColor" : "none"}/>
                          </svg>
                        )}
                        {preset.label} {preset.speed}x
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Speed Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-200">Kecepatan</label>
                  <span className="text-sm text-slate-400">{values.speed.toFixed(1)}x</span>
                </div>
                <Slider
                  value={[values.speed]}
                  min={0.5}
                  max={4.0}
                  step={0.1}
                  onValueChange={([val]) => onChange({ ...values, speed: val })}
                  className="py-1"
                />
              </div>

              {/* Amplify Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-200">Amplifikasi (dB)</label>
                  <span className="text-sm text-slate-400">{values.amplify} dB</span>
                </div>
                <Slider
                  value={[values.amplify]}
                  min={-20}
                  max={20}
                  step={1}
                  onValueChange={([val]) => onChange({ ...values, amplify: val })}
                  className="py-1"
                />
              </div>

              {/* Max Duration Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-200">Durasi per Part (maks 400s)</label>
                  <span className="text-sm text-slate-400">{values.maxDuration}s</span>
                </div>
                <Slider
                  value={[values.maxDuration]}
                  min={10}
                  max={400}
                  step={10}
                  onValueChange={([val]) => onChange({ ...values, maxDuration: val })}
                  className="py-1"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Jika lagu lebih panjang dari durasi ini, akan otomatis dipecah menjadi beberapa part.
                </p>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <Button 
        size="lg" 
        className="w-full h-12 text-base rounded-xl transition-colors bg-[#335fff] hover:bg-[#335fff]/90 text-white border-transparent"
        onClick={onConvert}
        disabled={!canConvert || isConverting}
      >
        {isConverting ? "Mengkonversi..." : "Konversi dan Upload Audio"}
      </Button>
    </div>
  );
}
