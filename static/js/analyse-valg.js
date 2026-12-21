// personvern.html: «Endre valg for statistikk». Forgets the yes or no from the banner on the front page
// (localStorage skolekartet.analyse), so the banner asks again there, and deletes the Google Analytics
// cookies (_ga, _ga_…) that a yes left. Its own file: analytics.js runs only on the front page, and
// personvern.html must not load Google.
(function () {
    const KEY = 'skolekartet.analyse';
    const say = (text) => (typeof t === 'function' ? t(text) : text);

    function dropGoogleCookies() {
        const host = location.hostname;
        // GA puts its cookies on the widest domain it can (".skolekartet.no"), so try each level
        const parts = host.split('.');
        const domains = [''];
        for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join('.')}`);
        document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(name => /^_ga(_|$)/.test(name)).forEach(name => {
            domains.forEach(domain => {
                document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
            });
        });
    }

    document.addEventListener('click', event => {
        const button = event.target.closest('[data-analyse-reset]');
        if (!button) return;
        try { localStorage.removeItem(KEY); } catch (_) { /* storage blocked: nothing saved */ }
        dropGoogleCookies();
        const status = document.getElementById('analyseStatus');
        if (status) {
            status.textContent = say('Valget er glemt, og informasjonskapslene fra Google Analytics er slettet. Du blir spurt på nytt neste gang du åpner forsiden.');
            status.hidden = false;
        }
    });
})();
