import { create } from 'zustand';
import type { Project, Card, Workspace, EditorState, Layer } from '../models/types';
import { workspaceManager } from '../managers/workspaceManager';
import { projectManager } from '../managers/projectManager';
import { generateId } from '../utils/id';

interface AppStore {
  // Workspace state
  workspace: Workspace | null;
  isLoading: boolean;

  // Editor state
  editorState: EditorState;
  selectedLayerId: string | null;
  zoom: number;

  // Actions
  init: () => Promise<void>;
  createProject: (name: string) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  selectProject: (projectId: string) => Promise<void>;
  createCard: (name: string, width?: number, height?: number) => Promise<void>;
  selectCard: (cardId: string) => void;
  setEditorState: (state: EditorState) => void;
  setSelectedLayerId: (id: string | null) => void;
  setZoom: (zoom: number) => void;

  // Layer actions
  addQrCodeLayer: () => Promise<void>;
  addTextLayer: () => Promise<void>;
  updateLayer: (layerId: string, updates: Partial<Layer>) => Promise<void>;
  deleteLayer: (layerId: string) => Promise<void>;
  updateLayerPosition: (layerId: string, x: number, y: number) => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  workspace: null,
  isLoading: true,
  editorState: 'idle',
  selectedLayerId: null,
  zoom: 100,

  init: async () => {
    const workspace = await workspaceManager.init();
    set({ workspace, isLoading: false });
  },

  createProject: async (name: string) => {
    await projectManager.createProject(name);
    const workspace = await workspaceManager.getWorkspace();
    set({ workspace });
  },

  deleteProject: async (projectId: string) => {
    await projectManager.deleteProject(projectId);
    const workspace = await workspaceManager.getWorkspace();
    set({ workspace });
  },

  selectProject: async (projectId: string) => {
    await workspaceManager.setCurrentProject(projectId);
    const workspace = await workspaceManager.getWorkspace();
    set({ workspace });
  },

  createCard: async (name: string, width = 600, height = 800) => {
    const { workspace } = get();
    if (!workspace?.currentProjectId) return;
    const newCard = await projectManager.createCard(workspace.currentProjectId, name, width, height);
    const updatedProject = await projectManager.loadProject(workspace.currentProjectId);
    if (updatedProject) {
      await workspaceManager.setCurrentCard(newCard.id);
      const ws = await workspaceManager.getWorkspace();
      const idx = ws.projects.findIndex((p) => p.id === updatedProject.id);
      if (idx >= 0) ws.projects[idx] = updatedProject;
      set({ workspace: ws, selectedLayerId: null, editorState: 'idle' });
    }
  },

  selectCard: async (cardId: string) => {
    await workspaceManager.setCurrentCard(cardId);
    const ws = await workspaceManager.getWorkspace();
    set({ workspace: ws, selectedLayerId: null, editorState: 'idle' });
  },

  setEditorState: (state: EditorState) => set({ editorState: state }),
  setSelectedLayerId: (id: string | null) =>
    set({ selectedLayerId: id, editorState: id ? 'selected' : 'idle' }),
  setZoom: (zoom: number) => set({ zoom }),

  addQrCodeLayer: async () => {
    const { workspace } = get();
    if (!workspace?.currentProjectId || !workspace.currentCardId) return;

    const project = await projectManager.loadProject(workspace.currentProjectId);
    if (!project) return;

    const card = project.cards.find((c) => c.id === workspace.currentCardId);
    if (!card) return;

    const newLayer: Layer = {
      id: generateId(),
      name: `二维码 ${card.layers.length + 1}`,
      type: 'qrcode',
      visible: true,
      locked: false,
      x: Math.round((card.canvasWidth - 200) / 2),
      y: Math.round((card.canvasHeight - 200) / 2),
      width: 200,
      height: 200,
      rotation: 0,
      opacity: 100,
      qrContent: '欢迎使用 GlobalKill 卡牌编辑器！\n扫码即可访问，任何人都能识别这个二维码。',
      qrForeground: '#FFFAF0',
      qrBackground: '#5C1214',
    };

    card.layers.push(newLayer);
    card.updatedAt = Date.now();
    await projectManager.updateProject(project);

    const ws = await workspaceManager.getWorkspace();
    const idx = ws.projects.findIndex((p) => p.id === project.id);
    if (idx >= 0) ws.projects[idx] = project;
    set({ workspace: ws, selectedLayerId: newLayer.id, editorState: 'selected' });
  },

  addTextLayer: async () => {
    const { workspace } = get();
    if (!workspace?.currentProjectId || !workspace.currentCardId) return;

    const project = await projectManager.loadProject(workspace.currentProjectId);
    if (!project) return;

    const card = project.cards.find((c) => c.id === workspace.currentCardId);
    if (!card) return;

    const newLayer: Layer = {
      id: generateId(),
      name: `文字 ${card.layers.length + 1}`,
      type: 'text',
      visible: true,
      locked: false,
      x: 50,
      y: 50,
      width: 200,
      height: 40,
      rotation: 0,
      opacity: 100,
      text: '双击编辑文字',
      fontSize: 24,
      color: '#1F2937',
      fontWeight: 'normal',
      align: 'left',
    };

    card.layers.push(newLayer);
    card.updatedAt = Date.now();
    await projectManager.updateProject(project);

    const ws = await workspaceManager.getWorkspace();
    const idx = ws.projects.findIndex((p) => p.id === project.id);
    if (idx >= 0) ws.projects[idx] = project;
    set({ workspace: ws, selectedLayerId: newLayer.id, editorState: 'selected' });
  },

  updateLayer: async (layerId: string, updates: Partial<Layer>) => {
    const { workspace } = get();
    if (!workspace?.currentProjectId || !workspace.currentCardId) return;

    const project = await projectManager.loadProject(workspace.currentProjectId);
    if (!project) return;

    const card = project.cards.find((c) => c.id === workspace.currentCardId);
    if (!card) return;

    const layerIndex = card.layers.findIndex((l) => l.id === layerId);
    if (layerIndex === -1) return;

    card.layers[layerIndex] = { ...card.layers[layerIndex], ...updates };
    card.updatedAt = Date.now();
    await projectManager.updateProject(project);

    const ws = await workspaceManager.getWorkspace();
    const idx = ws.projects.findIndex((p) => p.id === project.id);
    if (idx >= 0) ws.projects[idx] = project;
    set({ workspace: ws });
  },

  deleteLayer: async (layerId: string) => {
    const { workspace } = get();
    if (!workspace?.currentProjectId || !workspace.currentCardId) return;

    const project = await projectManager.loadProject(workspace.currentProjectId);
    if (!project) return;

    const card = project.cards.find((c) => c.id === workspace.currentCardId);
    if (!card) return;

    card.layers = card.layers.filter((l) => l.id !== layerId);
    card.updatedAt = Date.now();
    await projectManager.updateProject(project);

    const ws = await workspaceManager.getWorkspace();
    const idx = ws.projects.findIndex((p) => p.id === project.id);
    if (idx >= 0) ws.projects[idx] = project;
    set({ workspace: ws, selectedLayerId: null, editorState: 'idle' });
  },

  updateLayerPosition: (layerId: string, x: number, y: number) => {
    const { workspace } = get();
    if (!workspace) return;

    const newWorkspace = { ...workspace };
    const project = newWorkspace.projects.find((p) => p.id === newWorkspace.currentProjectId);
    if (!project) return;

    const card = project.cards.find((c) => c.id === newWorkspace.currentCardId);
    if (!card) return;

    const layer = card.layers.find((l) => l.id === layerId);
    if (!layer) return;

    layer.x = x;
    layer.y = y;
    set({ workspace: newWorkspace });
  },
}));
