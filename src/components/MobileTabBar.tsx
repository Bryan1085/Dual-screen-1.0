/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppMode } from '../types/loopa';
import { NAV_ITEMS } from '../lib/ui';

interface MobileTabBarProps {
  currentMode: AppMode;
  onSelectMode: (mode: AppMode) => void;
}

export const MobileTabBar: React.FC<MobileTabBarProps> = ({ currentMode, onSelectMode }) => (
  <nav
    aria-label="Modos de la aplicación"
    className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-zinc-800 bg-zinc-900/95 backdrop-blur pb-safe"
  >
    <ul className="grid grid-cols-5">
      {NAV_ITEMS.map(({ mode, shortLabel, icon: Icon }) => {
        const active = currentMode === mode;
        return (
          <li key={mode}>
            <button
              type="button"
              onClick={() => onSelectMode(mode)}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition ${
                active ? 'text-emerald-400' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span
                className={`flex items-center justify-center w-10 h-7 rounded-full transition ${
                  active ? 'bg-emerald-500/15' : ''
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              {shortLabel}
            </button>
          </li>
        );
      })}
    </ul>
  </nav>
);
