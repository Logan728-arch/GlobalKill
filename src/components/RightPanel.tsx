import { useState, useEffect } from 'react';
import { useAppStore } from '../stores/useAppStore';
import type { Project, Card, Layer } from '../models/types';

export default function RightPanel() {
  const { workspace, selectedLayerId, setSelectedLayerId, updateLayer } = useAppStore();

  const currentProject = workspace?.projects.find(
    (p: Project) => p.id === workspace.currentProjectId
  );
  const currentCard = currentProject?.cards.find(
    (c: Card) => c.id === workspace.currentCardId
  );

  if (!currentCard) {
    return (
      <div
        style={{
          width: '260px',
          flex: '0 0 260px',
          backgroundColor: '#FFFFFF',
          borderLeft: '1px solid #D1D5DB',
          padding: '16px',
        }}
      >
        <span style={{ fontSize: '13px', color: '#9CA3AF' }}>请先选择一个卡牌</span>
      </div>
    );
  }

  const selectedLayer = selectedLayerId
    ? currentCard.layers.find((l) => l.id === selectedLayerId)
    : null;

  return (
    <div
      style={{
        width: '260px',
        flex: '0 0 260px',
        backgroundColor: '#FFFFFF',
        borderLeft: '1px solid #D1D5DB',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div style={{ flex: '0 0 40%', borderBottom: '1px solid #E5E7EB', overflow: 'auto' }}>
        <div style={{ padding: '12px' }}>
          <h3 style={{ fontSize: '13px', fontWeight: 600, color: '#6B7280', marginBottom: '8px' }}>
            对象列表
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {[...currentCard.layers].reverse().map((layer: Layer) => (
              <div
                key={layer.id}
                onClick={() => setSelectedLayerId(layer.id)}
                style={{
                  padding: '8px 10px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: selectedLayerId === layer.id ? '#EFF6FF' : 'transparent',
                  border:
                    selectedLayerId === layer.id ? '1px solid #3B82F6' : '1px solid transparent',
                }}
              >
                <span>
                  {layer.type === 'image' ? '🖼️' : layer.type === 'qrcode' ? '📱' : '📝'}
                </span>
                <span style={{ flex: 1, color: layer.visible ? '#1F2937' : '#9CA3AF' }}>
                  {layer.name}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    updateLayer(layer.id, { visible: !layer.visible });
                  }}
                  style={{
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    fontSize: '12px',
                    padding: '2px',
                  }}
                >
                  {layer.visible ? '👁️' : '🚫'}
                </button>
              </div>
            ))}
            {currentCard.layers.length === 0 && (
              <span style={{ fontSize: '12px', color: '#9CA3AF', padding: '8px' }}>
                暂无图层，点击工具栏添加
              </span>
            )}
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '12px' }}>
        <h3 style={{ fontSize: '13px', fontWeight: 600, color: '#6B7280', marginBottom: '12px' }}>
          属性面板
        </h3>
        {selectedLayer ? (
          <PropertyEditor layer={selectedLayer} onUpdate={(updates) => updateLayer(selectedLayer.id, updates)} />
        ) : (
          <CanvasProperties card={currentCard} />
        )}
      </div>
    </div>
  );
}

function CanvasProperties({ card }: { card: Card }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <PropertyRow label="画布宽度" value={`${card.canvasWidth}px`} />
      <PropertyRow label="画布高度" value={`${card.canvasHeight}px`} />
      <PropertyRow label="图层数量" value={`${card.layers.length}`} />
      <div style={{ marginTop: '16px', padding: '12px', backgroundColor: '#F9FAFB', borderRadius: '8px', fontSize: '12px', color: '#6B7280', lineHeight: 1.6 }}>
        <div style={{ fontWeight: 600, marginBottom: '8px', color: '#374151' }}>使用提示：</div>
        <div>• 点击工具栏「添加二维码」生成可扫描的二维码</div>
        <div>• 点击图层选中后可拖拽移动</div>
        <div>• 双击文字可编辑内容</div>
        <div>• 按住 Ctrl/Cmd + 滚轮缩放画布</div>
      </div>
    </div>
  );
}

function PropertyEditor({ layer, onUpdate }: { layer: Layer; onUpdate: (updates: Partial<Layer>) => void }) {
  const [localValues, setLocalValues] = useState({
    name: layer.name,
    x: layer.x,
    y: layer.y,
    width: layer.width,
    height: layer.height,
    rotation: layer.rotation,
    opacity: layer.opacity,
    qrContent: layer.qrContent || '',
    qrForeground: layer.qrForeground || '#000000',
    qrBackground: layer.qrBackground || '#FFFFFF',
    text: layer.text || '',
    fontSize: layer.fontSize || 16,
    color: layer.color || '#000000',
    fontWeight: layer.fontWeight || 'normal',
    align: layer.align || 'left',
  });

  useEffect(() => {
    setLocalValues({
      name: layer.name,
      x: layer.x,
      y: layer.y,
      width: layer.width,
      height: layer.height,
      rotation: layer.rotation,
      opacity: layer.opacity,
      qrContent: layer.qrContent || '',
      qrForeground: layer.qrForeground || '#000000',
      qrBackground: layer.qrBackground || '#FFFFFF',
      text: layer.text || '',
      fontSize: layer.fontSize || 16,
      color: layer.color || '#000000',
      fontWeight: layer.fontWeight || 'normal',
      align: layer.align || 'left',
    });
  }, [layer.id]);

  const handleChange = (key: string, value: string | number, commit = false) => {
    setLocalValues((prev) => ({ ...prev, [key]: value }));
    if (commit) {
      onUpdate({ [key]: value });
    }
  };

  const handleBlur = (key: string) => {
    const value = (localValues as any)[key];
    onUpdate({ [key]: value });
  };

  const typeLabel = layer.type === 'image' ? '图片' : layer.type === 'qrcode' ? '二维码' : '文字';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ padding: '8px 12px', backgroundColor: '#F3F4F6', borderRadius: '6px', fontSize: '12px', color: '#4B5563' }}>
        类型：{typeLabel}
      </div>

      <PropertyInput label="名称" value={localValues.name} onChange={(v) => handleChange('name', v)} onBlur={() => handleBlur('name')} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <PropertyNumber label="X" value={localValues.x} onChange={(v) => handleChange('x', v, true)} />
        <PropertyNumber label="Y" value={localValues.y} onChange={(v) => handleChange('y', v, true)} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <PropertyNumber label="宽度" value={localValues.width} onChange={(v) => handleChange('width', v, true)} min={20} />
        <PropertyNumber label="高度" value={localValues.height} onChange={(v) => handleChange('height', v, true)} min={20} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <PropertyNumber label="旋转°" value={localValues.rotation} onChange={(v) => handleChange('rotation', v, true)} min={0} max={360} />
        <PropertyNumber label="透明度%" value={localValues.opacity} onChange={(v) => handleChange('opacity', v, true)} min={0} max={100} />
      </div>

      {layer.type === 'qrcode' && (
        <>
          <div style={{ height: '1px', backgroundColor: '#E5E7EB', margin: '4px 0' }} />
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#374151' }}>二维码设置</div>
          <PropertyTextarea
            label="二维码内容"
            value={localValues.qrContent}
            onChange={(v) => handleChange('qrContent', v)}
            onBlur={() => handleBlur('qrContent')}
            placeholder="输入网址、文本、联系方式等"
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <PropertyColor label="前景色" value={localValues.qrForeground} onChange={(v) => handleChange('qrForeground', v, true)} />
            <PropertyColor label="背景色" value={localValues.qrBackground} onChange={(v) => handleChange('qrBackground', v, true)} />
          </div>
          <div style={{ fontSize: '11px', color: '#9CA3AF', lineHeight: 1.5 }}>
            提示：可输入网址（https://...）、纯文本、电话号码、WiFi信息等，任何扫码软件都可识别
          </div>
        </>
      )}

      {layer.type === 'text' && (
        <>
          <div style={{ height: '1px', backgroundColor: '#E5E7EB', margin: '4px 0' }} />
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#374151' }}>文字设置</div>
          <PropertyTextarea
            label="文字内容"
            value={localValues.text}
            onChange={(v) => handleChange('text', v)}
            onBlur={() => handleBlur('text')}
            placeholder="输入文字内容"
          />
          <PropertyNumber label="字号" value={localValues.fontSize} onChange={(v) => handleChange('fontSize', v, true)} min={8} max={200} />
          <PropertyColor label="文字颜色" value={localValues.color} onChange={(v) => handleChange('color', v, true)} />
          <PropertySelect
            label="字重"
            value={localValues.fontWeight}
            options={[
              { value: 'normal', label: '正常' },
              { value: 'bold', label: '粗体' },
            ]}
            onChange={(v) => handleChange('fontWeight', v, true)}
          />
          <PropertySelect
            label="对齐"
            value={localValues.align}
            options={[
              { value: 'left', label: '左对齐' },
              { value: 'center', label: '居中' },
              { value: 'right', label: '右对齐' },
            ]}
            onChange={(v) => handleChange('align', v, true)}
          />
        </>
      )}
    </div>
  );
}

function PropertyRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: '12px', color: '#6B7280' }}>{label}</span>
      <span style={{ fontSize: '13px', color: '#1F2937', fontWeight: 500 }}>{value}</span>
    </div>
  );
}

function PropertyInput({ label, value, onChange, onBlur }: { label: string; value: string; onChange: (v: string) => void; onBlur?: () => void }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        style={{
          width: '100%',
          padding: '6px 8px',
          border: '1px solid #D1D5DB',
          borderRadius: '4px',
          fontSize: '13px',
          boxSizing: 'border-box',
        }}
      />
    </div>
  );
}

function PropertyNumber({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min?: number; max?: number }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>{label}</label>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          width: '100%',
          padding: '6px 8px',
          border: '1px solid #D1D5DB',
          borderRadius: '4px',
          fontSize: '13px',
          boxSizing: 'border-box',
        }}
      />
    </div>
  );
}

function PropertyColor({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>{label}</label>
      <div style={{ display: 'flex', gap: '4px' }}>
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: '32px',
            height: '32px',
            border: '1px solid #D1D5DB',
            borderRadius: '4px',
            padding: '2px',
            cursor: 'pointer',
          }}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            flex: 1,
            padding: '6px 8px',
            border: '1px solid #D1D5DB',
            borderRadius: '4px',
            fontSize: '12px',
            boxSizing: 'border-box',
          }}
        />
      </div>
    </div>
  );
}

function PropertyTextarea({ label, value, onChange, onBlur, placeholder }: { label: string; value: string; onChange: (v: string) => void; onBlur?: () => void; placeholder?: string }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>{label}</label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        rows={3}
        style={{
          width: '100%',
          padding: '6px 8px',
          border: '1px solid #D1D5DB',
          borderRadius: '4px',
          fontSize: '13px',
          boxSizing: 'border-box',
          resize: 'vertical',
        }}
      />
    </div>
  );
}

function PropertySelect({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: '6px 8px',
          border: '1px solid #D1D5DB',
          borderRadius: '4px',
          fontSize: '13px',
          boxSizing: 'border-box',
          backgroundColor: '#FFFFFF',
        }}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}
