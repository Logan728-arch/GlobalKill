import { useState, useRef, useEffect } from 'react';
import type { Layer } from '../models/types';

interface TextLayerProps {
  layer: Layer;
  isSelected: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onTextChange: (text: string) => void;
}

export default function TextLayer({ layer, isSelected, onMouseDown, onTextChange }: TextLayerProps) {
  const [isEditing, setIsEditing] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  if (!layer.visible) return null;

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleBlur = () => {
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  return (
    <div
      onMouseDown={isEditing ? undefined : onMouseDown}
      onDoubleClick={handleDoubleClick}
      style={{
        position: 'absolute',
        left: layer.x,
        top: layer.y,
        width: layer.width,
        minHeight: layer.height,
        cursor: isEditing ? 'text' : 'move',
        opacity: layer.opacity / 100,
        transform: `rotate(${layer.rotation}deg)`,
        border: isSelected ? '2px solid #3B82F6' : '2px solid transparent',
        boxSizing: 'border-box',
        padding: 4,
      }}
    >
      {isEditing ? (
        <textarea
          ref={inputRef}
          value={layer.text || ''}
          onChange={(e) => onTextChange(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            outline: 'none',
            background: 'rgba(59, 130, 246, 0.1)',
            resize: 'none',
            fontFamily: layer.font || 'sans-serif',
            fontSize: layer.fontSize || 16,
            fontWeight: layer.fontWeight as any || 'normal',
            color: layer.color || '#000000',
            textAlign: layer.align || 'left',
            lineHeight: layer.lineHeight || 1.2,
            letterSpacing: layer.letterSpacing || 0,
            padding: 0,
            margin: 0,
          }}
        />
      ) : (
        <div
          style={{
            width: '100%',
            height: '100%',
            fontFamily: layer.font || 'sans-serif',
            fontSize: layer.fontSize || 16,
            fontWeight: layer.fontWeight as any || 'normal',
            color: layer.color || '#000000',
            textAlign: layer.align || 'left',
            lineHeight: layer.lineHeight || 1.2,
            letterSpacing: layer.letterSpacing || 0,
            wordBreak: 'break-word',
            whiteSpace: 'pre-wrap',
          }}
        >
          {layer.text || ''}
        </div>
      )}
      {isSelected && !isEditing && (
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
