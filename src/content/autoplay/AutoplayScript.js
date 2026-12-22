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

    const { videoId, autoplayEnabled } = script.dataset;
    const actionName = autoplayEnabled === 'true'
        ? 'yt-enable-autoplay-command'
        : 'yt-disable-autoplay-command';
    const deadline = Date.now() + 5000;
    let lastRequest = null;

    function applyWhenReady() {
        if (!script.isConnected) return;
        if (location.pathname !== '/watch' || new URLSearchParams(location.search).get('v') !== videoId) {
            script.remove();
            return;
        }

        const watch = document.querySelector('ytd-watch-flexy');
        const router = document.querySelector('ytd-app')?.actionRouter_;
        const button = document.querySelector('#movie_player .ytp-autonav-toggle-button');

        if (lastRequest !== null && button?.getAttribute('aria-checked') === autoplayEnabled) {
            script.remove();
            return;
        }

        const now = Date.now();
        if (now >= deadline) {
            script.remove();
            return;
        }

        if (watch && (!watch.videoId || watch.videoId === videoId) &&
            typeof router?.handleAction === 'function' && router.actionRoutingMap?.get(actionName)?.size &&
            (lastRequest === null || now - lastRequest >= 500)) {
            lastRequest = now;
            router.handleAction({ actionName, args: [], target: watch, returnValue: [] });
        }

        setTimeout(applyWhenReady, 100);
    }

    applyWhenReady();
})();
