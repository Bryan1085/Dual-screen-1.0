/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Box,
  Network,
  Palette,
  Wand2,
  Scissors,
  ListTree,
  Sliders,
  Image as ImageIcon,
  Monitor,
  Tablet,
  Radio,
  Share2,
  SplitSquareVertical,
  LucideIcon
} from 'lucide-react';
import { AppMode, ConnectionStatus } from '../types/loopa';

export const APP_MODES: AppMode[] = ['dashboard', 'host', 'display', 'universal', 'simulator'];

export const NAV_ITEMS: { mode: AppMode; label: string; shortLabel: string; icon: LucideIcon }[] = [
  { mode: 'dashboard', label: 'Panel Principal', shortLabel: 'Inicio', icon: Monitor },
  { mode: 'host', label: 'Estación Host', shortLabel: 'Host', icon: Tablet },
  { mode: 'display', label: 'Receptor Display', shortLabel: 'Display', icon: Radio },
  { mode: 'universal', label: 'Duplicación Universal', shortLabel: 'Universal', icon: Share2 },
  { mode: 'simulator', label: 'Simulador Dual', shortLabel: 'Simulador', icon: SplitSquareVertical }
];

export const STATUS_META: Record<ConnectionStatus, { label: string; dot: string; badge: string }> = {
  connected: {
    label: 'Conectado',
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
  },
  connecting: {
    label: 'Conectando',
    dot: 'bg-amber-400 animate-pulse',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30'
  },
  reconnecting: {
    label: 'Reconectando',
    dot: 'bg-amber-400 animate-pulse',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30'
  },
  failed: {
    label: 'Error',
    dot: 'bg-rose-500',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30'
  },
  disconnected: {
    label: 'Desconectado',
    dot: 'bg-zinc-500',
    badge: 'bg-zinc-800 text-zinc-300 border-zinc-700'
  }
};

const PANEL_ICONS: Record<string, { icon: LucideIcon; color: string }> = {
  Box: { icon: Box, color: 'text-emerald-400' },
  Network: { icon: Network, color: 'text-blue-400' },
  Palette: { icon: Palette, color: 'text-purple-400' },
  Wand2: { icon: Wand2, color: 'text-amber-400' },
  Scissors: { icon: Scissors, color: 'text-rose-400' },
  ListTree: { icon: ListTree, color: 'text-emerald-400' },
  Sliders: { icon: Sliders, color: 'text-cyan-400' },
  Image: { icon: ImageIcon, color: 'text-zinc-300' }
};

export const PanelIcon: React.FC<{ name: string; className?: string }> = ({ name, className = 'w-4 h-4' }) => {
  const { icon: Icon, color } = PANEL_ICONS[name] ?? PANEL_ICONS.Image;
  return <Icon className={`${className} ${color}`} aria-hidden="true" />;
};

/** Clipboard writes can be blocked inside iframes or non-secure contexts. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      textarea.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
