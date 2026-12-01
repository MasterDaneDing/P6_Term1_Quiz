import { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import type { ComicPanelItem } from '../data/quizData';
import {
  StorybookIllustration,
  type AssetStatusEntry,
} from './StorybookIllustration';

interface PartAComicStripProps {
  slots: ComicPanelItem[];
  trayPanels: ComicPanelItem[];
  placed: Record<number, ComicPanelItem>;
  selectedTrayPanelId: string | null;
  isLocked: boolean;
  assets: Record<string, AssetStatusEntry>;
  onSelectTrayPanel: (panelId: string | null) => void;
  onPlacePanel: (panelId: string, targetSlot: number) => void;
  onRemoveFromSlot: (slotNumber: number) => void;
  onResetAll: () => void;
}

export function PartAComicStrip({
  slots,
  trayPanels,
  placed,
  selectedTrayPanelId,
  isLocked,
  assets,
  onSelectTrayPanel,
  onPlacePanel,
  onRemoveFromSlot,
  onResetAll,
}: PartAComicStripProps) {
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);

  const placedIds = new Set(Object.values(placed).map((p) => p.id));
  const availableTray = trayPanels.filter((panel) => !placedIds.has(panel.id));
  const placedCount = Object.keys(placed).length;

  return (
    <section
      aria-labelledby="partATitle"
      className="bg-[#faf4e6] border-[3px] border-[#231a14] rounded-[14px] shadow-[0_8px_0_#231a14] p-5 sm:p-6 mb-7"
    >
      <div className="border-b-2 border-[#e6d3ad] pb-4 mb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
          <p className="font-display text-xs font-bold tracking-[0.08em] uppercase text-[#8c621b]">
            Part A · 5 Marks · <span className="tabular-nums">{placedCount}/5</span> Placed
          </p>
        </div>
        <h2 id="partATitle" className="font-display text-2xl font-bold text-[#231a14] m-0">
          The Comic Strip Story
        </h2>
        <p className="text-[#534235] text-base mt-1 mb-0">
          Read the sentence beneath each empty comic box, then drag the matching 1920s illustration into the box—or tap a picture below and tap the box.
        </p>
      </div>

      {/* 5 Story Slots */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6"
        aria-label="Comic Story Boxes"
      >
        {slots.map((slotObj) => {
          const placedPanel = placed[slotObj.slot];
          const isOver = dragOverSlot === slotObj.slot;
          const isReadyTarget = Boolean(selectedTrayPanelId && !isLocked);

          return (
            <div
              key={slotObj.slot}
              className="flex flex-col bg-[#fffdf8] border-2 border-[#231a14] rounded-[10px] overflow-hidden shadow-[3px_4px_0_rgba(35,26,20,0.12)]"
            >
              <div className="bg-[#231a14] text-[#faf4e6] font-display text-xs font-bold tracking-[0.06em] uppercase px-2.5 py-1.5 flex items-center justify-between">
                <span>Panel {slotObj.slot}</span>
                <span className="tabular-nums opacity-85">1 pt</span>
              </div>

              <div
                onDragOver={(e) => {
                  if (isLocked) return;
                  e.preventDefault();
                  setDragOverSlot(slotObj.slot);
                }}
                onDragLeave={() => {
                  if (dragOverSlot === slotObj.slot) setDragOverSlot(null);
                }}
                onDrop={(e) => {
                  if (isLocked) return;
                  e.preventDefault();
                  setDragOverSlot(null);
                  const panelId = e.dataTransfer.getData('text/plain');
                  if (panelId) onPlacePanel(panelId, slotObj.slot);
                }}
                onClick={() => {
                  if (isLocked) return;
                  if (selectedTrayPanelId) {
                    onPlacePanel(selectedTrayPanelId, slotObj.slot);
                  }
                }}
                className={`aspect-square w-full border-b-2 border-[#231a14] relative flex items-center justify-center transition-colors ${
                  placedPanel ? 'bg-[#faf4e6]' : 'slot-pattern-bg'
                } ${isOver ? 'ring-4 ring-inset ring-[#c49234] bg-[#fff6d9]' : ''} ${
                  !isOver && isReadyTarget ? 'ring-3 ring-inset ring-[#2e5d5e] cursor-pointer' : ''
                }`}
              >
                {placedPanel ? (
                  <div
                    draggable={!isLocked}
                    onDragStart={(e) => {
                      if (isLocked) {
                        e.preventDefault();
                        return;
                      }
                      e.dataTransfer.setData('text/plain', placedPanel.id);
                    }}
                    className={`w-full h-full relative ${isLocked ? '' : 'cursor-grab'}`}
                  >
                    <StorybookIllustration
                      assetId={placedPanel.assetId}
                      alt={placedPanel.label}
                      assetEntry={assets[placedPanel.assetId]}
                    />
                    {!isLocked && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveFromSlot(slotObj.slot);
                        }}
                        title="Return panel to tray"
                        aria-label={`Remove panel from Panel ${slotObj.slot}`}
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full border-2 border-[#231a14] bg-[#faf4e6]/95 text-[#231a14] hover:bg-[#872b33] hover:text-white flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5d5e]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="text-center px-3 text-[#534235] italic text-sm select-none">
                    {isReadyTarget ? 'Tap here to place' : 'Drag panel here'}
                  </div>
                )}
              </div>

              <div className="px-2.5 py-3 text-[0.94rem] font-semibold leading-snug text-center min-h-[68px] flex items-center justify-center bg-[#f3e8cf] text-[#231a14]">
                {slotObj.sentence}
              </div>
            </div>
          );
        })}
      </div>

      {/* Illustration Tray */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
        <span className="font-display font-bold text-base text-[#231a14]">
          Illustration Tray — Choose the 5 panels that match your story ({availableTray.length} remaining)
        </span>
        <button
          type="button"
          disabled={isLocked || placedCount === 0}
          onClick={onResetAll}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-2 border-[#231a14] bg-[#f3e8cf] hover:bg-[#ebd18d] text-[#231a14] font-display text-xs font-bold whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5d5e]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Panels
        </button>
      </div>

      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 p-3.5 bg-[#f3e8cf] border-2 border-dashed border-[#8c621b] rounded-xl min-h-[150px]"
        aria-label="Draggable Comic Panels"
      >
        {availableTray.length === 0 ? (
          <div className="col-span-full flex items-center justify-center py-6 text-sm italic text-[#534235]">
            All 8 illustrations have been placed.
          </div>
        ) : (
          availableTray.map((panel) => {
            const isSelected = selectedTrayPanelId === panel.id;
            return (
              <button
                key={panel.id}
                type="button"
                disabled={isLocked}
                draggable={!isLocked}
                onDragStart={(e) => {
                  if (isLocked) {
                    e.preventDefault();
                    return;
                  }
                  e.dataTransfer.setData('text/plain', panel.id);
                  onSelectTrayPanel(panel.id);
                }}
                onClick={() => {
                  if (isLocked) return;
                  onSelectTrayPanel(isSelected ? null : panel.id);
                }}
                aria-label={panel.label}
                aria-pressed={isSelected}
                className={`group aspect-square w-full p-0 bg-[#fffdf7] border-2 border-[#231a14] rounded-lg overflow-hidden shadow-[3px_4px_0_rgba(35,26,20,0.18)] transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2e5d5e] ${
                  isLocked ? 'cursor-not-allowed opacity-80' : 'cursor-grab hover:-translate-y-1'
                } ${isSelected ? 'ring-4 ring-[#2e5d5e] -translate-y-1' : ''}`}
              >
                <StorybookIllustration
                  assetId={panel.assetId}
                  alt={panel.label}
                  assetEntry={assets[panel.assetId]}
                />
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
