/*
 * Copyright (C) 2025-present YouGo (https://github.com/youg-o)
 * This program is licensed under the GNU Affero General Public License v3.0.
 * You may redistribute it and/or modify it under the terms of the license.
 *
 * Attribution must be given to the original author.
 * This program is distributed without any warranty; see the license for details.
 */

import { currentSettings } from '../index';

let lastVideoId: string | null = null;
let pendingScript: HTMLScriptElement | null = null;

export function handleTheaterMode(): void {
    if (window !== window.top) return;

    const videoId = location.pathname === '/watch' ? new URLSearchParams(location.search).get('v') : null;
    if (!currentSettings?.theaterMode?.enabled || !videoId) {
        pendingScript?.remove();
        pendingScript = null;
        lastVideoId = null;
        return;
    }

    if (videoId === lastVideoId || videoId === pendingScript?.dataset.videoId) return;

    pendingScript?.remove();
    const script = document.createElement('script');
    script.src = browser.runtime.getURL('dist/content/scripts/TheaterModeScript.js');
    script.dataset.videoId = videoId;
    const finish = () => {
        script.remove();
        if (pendingScript !== script) return;
        pendingScript = null;
        if (script.dataset.applied === 'true') lastVideoId = videoId;
    };
    script.addEventListener('ycs-theater-mode-finished', finish, { once: true });
    script.addEventListener('error', finish, { once: true });
    pendingScript = script;
    document.documentElement.appendChild(script);
}
