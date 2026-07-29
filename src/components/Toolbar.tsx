import { useAppStore } from '../stores/useAppStore';

export default function Toolbar() {
  const { createProject, workspace, createCard, addQrCodeLayer, addTextLayer, selectedLayerId, deleteLayer } = useAppStore();

  const handleNewProject = async () => {
    const name = prompt('请输入项目名称:');
    if (name?.trim()) {
      await createProject(name.trim());
    }
  };

  const handleNewCard = async () => {
    const name = prompt('请输入卡牌名称:');
    if (name?.trim()) {
      await createCard(name.trim());
    }
  };

  const hasCard = !!(workspace?.currentProjectId && workspace?.currentCardId);

  return (
    <div
      style={{
        height: '48px',
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #D1D5DB',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: '12px',
        flexShrink: 0,
      }}
    >
      <span style={{ fontWeight: 'bold', fontSize: '16px', color: '#1F2937', marginRight: '16px' }}>
        GlobalKill Card Editor
      </span>

      <div style={{ width: '1px', height: '24px', backgroundColor: '#D1D5DB' }} />

      <button onClick={handleNewProject} style={btnStyle}>
        <span>+</span> 新建项目
      </button>

      {workspace?.currentProjectId && (
        <button onClick={handleNewCard} style={btnStyle}>
          <span>+</span> 新建卡牌
        </button>
      )}

      {hasCard && (
        <>
          <div style={{ width: '1px', height: '24px', backgroundColor: '#D1D5DB' }} />

          <button onClick={addQrCodeLayer} style={{ ...btnStyle, backgroundColor: '#5C1214', color: '#FFFAF0', borderColor: '#5C1214' }}>
            <span>📱</span> 添加二维码
          </button>

          <button onClick={addTextLayer} style={btnStyle}>
            <span>📝</span> 添加文字
          </button>
        </>
      )}

      {selectedLayerId && hasCard && (
        <>
          <div style={{ width: '1px', height: '24px', backgroundColor: '#D1D5DB' }} />
          <button
            onClick={() => deleteLayer(selectedLayerId)}
            style={{ ...btnStyle, color: '#DC2626', borderColor: '#FCA5A5' }}
          >
            <span>🗑️</span> 删除图层
          </button>
        </>
      )}
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  padding: '6px 12px',
  border: '1px solid #D1D5DB',
  borderRadius: '6px',
  backgroundColor: '#FFFFFF',
  color: '#1F2937',
  fontSize: '13px',
  cursor: 'pointer',
  transition: 'all 0.15s',
};
