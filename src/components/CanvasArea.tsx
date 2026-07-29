import { useRef, useState, useCallback } from 'react';
import { useAppStore } from '../stores/useAppStore';
import type { Project, Card, Layer } from '../models/types';
import QRCodeLayer from './QRCodeLayer';
import TextLayer from './TextLayer';

export default function CanvasArea() {
  const {
    workspace,
    zoom,
    setZoom,
    selectedLayerId,
    setSelectedLayerId,
    updateLayer,
    updateLayerPosition,
  } = useAppStore();

  const canvasRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [layerStart, setLayerStart] = useState({ x: 0, y: 0 });
  const [dragLayerId, setDragLayerId] = useState<string | null>(null);

  const currentProject = workspace?.projects.find(
    (p: Project) => p.id === workspace.currentProjectId
  );
  const currentCard = currentProject?.cards.find(
    (c: Card) => c.id === workspace.currentCardId
  );

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -10 : 10;
      setZoom(Math.max(10, Math.min(300, zoom + delta)));
    }
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current || (e.target as HTMLElement).classList.contains('canvas-bg')) {
      setSelectedLayerId(null);
    }
  };

  const handleLayerMouseDown = useCallback((e: React.MouseEvent, layer: Layer) => {
    e.stopPropagation();
    setSelectedLayerId(layer.id);

    if (layer.locked) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    setIsDragging(true);
    setDragLayerId(layer.id);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
    });
    setLayerStart({
      x: layer.x,
      y: layer.y,
    });
  }, [setSelectedLayerId]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !dragLayerId) return;

    const dx = (e.clientX - dragStart.x) / (zoom / 100);
    const dy = (e.clientY - dragStart.y) / (zoom / 100);

    const newX = Math.round(layerStart.x + dx);
    const newY = Math.round(layerStart.y + dy);

    updateLayerPosition(dragLayerId, newX, newY);
  }, [isDragging, dragLayerId, dragStart, layerStart, zoom, updateLayerPosition]);

  const handleMouseUp = useCallback(() => {
    if (isDragging && dragLayerId) {
      const layer = currentCard?.layers.find((l) => l.id === dragLayerId);
      if (layer) {
        updateLayer(dragLayerId, { x: layer.x, y: layer.y });
      }
    }
    setIsDragging(false);
    setDragLayerId(null);
  }, [isDragging, dragLayerId, currentCard, updateLayer]);

  const handleTextChange = (layerId: string, text: string) => {
    updateLayer(layerId, { text });
  };

  return (
    <div
      style={{
        flex: 1,
        minWidth: '400px',
        minHeight: 0,
        backgroundColor: '#E5E7EB',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'auto',
        position: 'relative',
        backgroundImage: 'radial-gradient(circle, #D1D5DB 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
      onWheel={handleWheel}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {currentCard ? (
        <div
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="canvas-bg"
          style={{
            width: currentCard.canvasWidth,
            height: currentCard.canvasHeight,
            backgroundColor: '#FFFFFF',
            boxShadow: '0 4px 30px rgba(0,0,0,0.15)',
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {currentCard.layers.map((layer: Layer) => {
            const isSelected = selectedLayerId === layer.id;

            if (layer.type === 'qrcode') {
              return (
                <QRCodeLayer
                  key={layer.id}
                  layer={layer}
                  isSelected={isSelected}
                  onMouseDown={(e) => handleLayerMouseDown(e, layer)}
                />
              );
            }

            if (layer.type === 'text') {
              return (
                <TextLayer
                  key={layer.id}
                  layer={layer}
                  isSelected={isSelected}
                  onMouseDown={(e) => handleLayerMouseDown(e, layer)}
                  onTextChange={(text) => handleTextChange(layer.id, text)}
                />
              );
            }

            return null;
          })}
        </div>
      ) : (
        <div style={{ color: '#9CA3AF', fontSize: '14px', textAlign: 'center' }}>
          <div style={{ marginBottom: '8px' }}>选择一个卡牌开始编辑</div>
          <div style={{ fontSize: '12px' }}>或创建一个新卡牌</div>
        </div>
      )}
    </div>
  );
}
