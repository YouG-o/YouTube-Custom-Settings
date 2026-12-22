/*
 * Copyright (C) 2025-present YouGo (https://github.com/youg-o)
 * This program is licensed under the GNU Affero General Public License v3.0.
 * You may redistribute it and/or modify it under the terms of the license.
 *
 * Attribution must be given to the original author.
 * This program is distributed without any warranty; see the license for details.
 */

(() => {
    const script = document.currentScript;
    if (!script?.isConnected) return;

    const actionName = 'yt-toggle-theater-mode';
    const videoId = script.dataset.videoId;
    const deadline = Date.now() + 5000;
    let actionRequested = false;

    function finish(applied) {
        script.dataset.applied = String(applied);
        script.dispatchEvent(new Event('ycs-theater-mode-finished'));
    }

    function applyWhenReady() {
        if (!script.isConnected) return;
        if (location.pathname !== '/watch' || new URLSearchParams(location.search).get('v') !== videoId) {
            finish(false);
            return;
        }

        const watch = document.querySelector('ytd-watch-flexy');
        if (watch?.videoId === videoId) {
            const router = document.querySelector('ytd-app')?.actionRouter_;
            if (!watch.theaterValue && !actionRequested && !document.fullscreenElement && !watch.fullscreen &&
                typeof router?.handleAction === 'function' && router.actionRoutingMap?.get(actionName)?.size) {
                actionRequested = true;
                try {
                    router.handleAction({ actionName, args: [true, false], target: watch, returnValue: [] });
                } catch {
                    finish(false);
                    return;
                }
            }

            if (watch.theaterValue) {
                finish(true);
                return;
            }
        }

        if (Date.now() < deadline) setTimeout(applyWhenReady, 100);
        else finish(false);
    }

    applyWhenReady();
})();
