import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import type { Layer } from '../models/types';

interface QRCodeLayerProps {
  layer: Layer;
  isSelected: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
}

export default function QRCodeLayer({ layer, isSelected, onMouseDown }: QRCodeLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    const generateQR = async () => {
      if (!layer.qrContent) return;
      try {
        const url = await QRCode.toDataURL(layer.qrContent, {
          width: Math.max(layer.width, layer.height),
          margin: 1,
          color: {
            dark: layer.qrForeground || '#000000',
            light: layer.qrBackground || '#FFFFFF',
          },
          errorCorrectionLevel: 'M',
        });
        setDataUrl(url);
      } catch (err) {
        console.error('QR Code generation failed:', err);
      }
    };
    generateQR();
  }, [layer.qrContent, layer.qrForeground, layer.qrBackground, layer.width, layer.height]);

  if (!layer.visible) return null;

  return (
    <div
      onMouseDown={onMouseDown}
      style={{
        position: 'absolute',
        left: layer.x,
        top: layer.y,
        width: layer.width,
        height: layer.height,
        cursor: 'move',
        opacity: layer.opacity / 100,
        transform: `rotate(${layer.rotation}deg)`,
        border: isSelected ? '2px solid #3B82F6' : '2px solid transparent',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      {dataUrl && (
        <img
          src={dataUrl}
          alt="QR Code"
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            pointerEvents: 'none',
            imageRendering: 'pixelated',
          }}
          draggable={false}
        />
      )}
      {isSelected && (
        <>
          <div style={handleStyle('nw')} />
          <div style={handleStyle('n')} />
          <div style={handleStyle('ne')} />
          <div style={handleStyle('w')} />
          <div style={handleStyle('e')} />
          <div style={handleStyle('sw')} />
          <div style={handleStyle('s')} />
          <div style={handleStyle('se')} />
        </>
      )}
    </div>
  );
}

function handleStyle(pos: string): React.CSSProperties {
  const size = 8;
  const base: React.CSSProperties = {
    position: 'absolute',
    width: size,
    height: size,
    backgroundColor: '#FFFFFF',
    border: '2px solid #3B82F6',
    borderRadius: 2,
  };

  switch (pos) {
    case 'nw':
      return { ...base, left: -size / 2, top: -size / 2, cursor: 'nw-resize' };
    case 'n':
      return { ...base, left: '50%', top: -size / 2, marginLeft: -size / 2, cursor: 'n-resize' };
    case 'ne':
      return { ...base, right: -size / 2, top: -size / 2, cursor: 'ne-resize' };
    case 'w':
      return { ...base, left: -size / 2, top: '50%', marginTop: -size / 2, cursor: 'w-resize' };
    case 'e':
      return { ...base, right: -size / 2, top: '50%', marginTop: -size / 2, cursor: 'e-resize' };
    case 'sw':
      return { ...base, left: -size / 2, bottom: -size / 2, cursor: 'sw-resize' };
    case 's':
      return { ...base, left: '50%', bottom: -size / 2, marginLeft: -size / 2, cursor: 's-resize' };
    case 'se':
      return { ...base, right: -size / 2, bottom: -size / 2, cursor: 'se-resize' };
    default:
      return base;
  }
}
