/*
 * Copyright (C) 2025-present YouGo (https://github.com/youg-o)
 * This program is licensed under the GNU Affero General Public License v3.0.
 * You may redistribute it and/or modify it under the terms of the license.
 *
 * Attribution must be given to the original author.
 * This program is distributed without any warranty; see the license for details.
 */

import { currentSettings } from '../index';

let pendingScript: HTMLScriptElement | null = null;

export function handleAutoplay(): void {
    if (window !== window.top) return;

    const setting = currentSettings?.autoplay;
    const videoId = location.pathname === '/watch' ? new URLSearchParams(location.search).get('v') : null;
    if (!setting?.enabled || !videoId) {
        pendingScript?.remove();
        pendingScript = null;
        return;
    }

    const autoplayEnabled = String(setting.value);
    if (pendingScript?.isConnected && pendingScript.dataset.videoId === videoId &&
        pendingScript.dataset.autoplayEnabled === autoplayEnabled) return;

    pendingScript?.remove();
    const script = document.createElement('script');
    script.src = browser.runtime.getURL('dist/content/scripts/AutoplayScript.js');
    script.dataset.videoId = videoId;
    script.dataset.autoplayEnabled = autoplayEnabled;
    script.addEventListener('error', () => script.remove(), { once: true });
    pendingScript = script;
    document.documentElement.appendChild(script);
}
