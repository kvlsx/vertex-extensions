'use strict';

/**
 * Zweiter Schwung Erweiterungen: gehostete Web-Dienste, drei Videodienste mit
 * `realtime` und selbst gehostete Dienste, deren Adresse der Nutzer bei der
 * Installation eintraegt (`urlPrompt`).
 *
 * Aufnahmekriterium fuer gehostete Dienste: Anmeldung in derselben Ansicht oder
 * per Popup (beides traegt Vertex seit 0.0.80), keine Browser-Erweiterung
 * noetig, kein DRM. Alles, was daran scheitert, steht hier bewusst nicht.
 *
 * Nutzung:  node tools/gen-batch2.js  &&  node tools/sign.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const EXT = path.join(ROOT, 'extensions');
const VERSION = '1.0.0';

const favicon = (domain) => `https://www.google.com/s2/favicons?sz=64&domain=${domain}`;

// id, Name, Diensttyp, URL, Zeichen, Farbe, Anbieter, Homepage, Favicon-Domain, Beschreibung
const HOSTED = [
    // E-Mail
    ['protonmail', 'Proton Mail', 'protonmail', 'https://mail.proton.me', '✉️', '#6d4aff', 'Proton AG', 'https://proton.me/mail', 'proton.me', 'Proton Mail encrypted mailbox.'],
    ['tuta', 'Tuta Mail', 'tuta', 'https://app.tuta.com', '🔐', '#850122', 'Tutao GmbH', 'https://tuta.com', 'tuta.com', 'Tuta encrypted mailbox.'],
    ['gmail', 'Gmail', 'gmail', 'https://mail.google.com', '📧', '#ea4335', 'Google', 'https://mail.google.com', 'mail.google.com', 'Gmail mailbox.'],
    ['outlook', 'Outlook', 'outlook', 'https://outlook.live.com/mail/', '📨', '#0078d4', 'Microsoft', 'https://outlook.com', 'outlook.com', 'Outlook mailbox.'],
    ['fastmail', 'Fastmail', 'fastmail', 'https://app.fastmail.com', '📬', '#0067b9', 'Fastmail Pty Ltd', 'https://fastmail.com', 'fastmail.com', 'Fastmail mailbox.'],
    ['zoho-mail', 'Zoho Mail', 'zohomail', 'https://mail.zoho.eu', '📪', '#e42527', 'Zoho Corporation', 'https://zoho.com/mail', 'zoho.com', 'Zoho Mail mailbox.'],

    // Notizen und Kalender
    ['notion', 'Notion', 'notion', 'https://www.notion.so', '📓', '#101010', 'Notion Labs', 'https://notion.so', 'notion.so', 'Notion notes and databases.'],
    ['standard-notes', 'Standard Notes', 'standardnotes', 'https://app.standardnotes.com', '🗒️', '#086dd6', 'Standard Notes', 'https://standardnotes.com', 'standardnotes.com', 'Standard Notes encrypted notes.'],
    ['google-calendar', 'Google Calendar', 'gcalendar', 'https://calendar.google.com', '📅', '#4285f4', 'Google', 'https://calendar.google.com', 'calendar.google.com', 'Google Calendar.'],

    // Aufgaben
    ['todoist', 'Todoist', 'todoist', 'https://app.todoist.com/app', '☑️', '#e44332', 'Doist', 'https://todoist.com', 'todoist.com', 'Todoist task lists.'],
    ['trello', 'Trello', 'trello', 'https://trello.com', '📋', '#0079bf', 'Atlassian', 'https://trello.com', 'trello.com', 'Trello boards.'],

    // Entwicklung und Betrieb
    ['github', 'GitHub', 'github', 'https://github.com', '🐙', '#24292f', 'GitHub Inc.', 'https://github.com', 'github.com', 'GitHub repositories, issues and notifications.'],
    ['gitlab', 'GitLab', 'gitlab', 'https://gitlab.com', '🦊', '#fc6d26', 'GitLab Inc.', 'https://gitlab.com', 'gitlab.com', 'GitLab repositories and pipelines.'],
    ['codeberg', 'Codeberg', 'codeberg', 'https://codeberg.org', '🏔️', '#2185d0', 'Codeberg e.V.', 'https://codeberg.org', 'codeberg.org', 'Codeberg repositories.'],
    ['sentry', 'Sentry', 'sentry', 'https://sentry.io', '🛡️', '#362d59', 'Functional Software', 'https://sentry.io', 'sentry.io', 'Sentry error monitoring.'],
    ['vercel', 'Vercel', 'vercel', 'https://vercel.com/dashboard', '▲', '#101010', 'Vercel Inc.', 'https://vercel.com', 'vercel.com', 'Vercel deployments.'],
    ['netlify', 'Netlify', 'netlify', 'https://app.netlify.com', '🌐', '#00c7b7', 'Netlify', 'https://netlify.com', 'netlify.com', 'Netlify deployments.'],
    ['cloudflare', 'Cloudflare', 'cloudflare', 'https://dash.cloudflare.com', '☁️', '#f38020', 'Cloudflare Inc.', 'https://cloudflare.com', 'cloudflare.com', 'Cloudflare dashboard.'],

    // Entwurf und Whiteboards
    ['excalidraw', 'Excalidraw', 'excalidraw', 'https://excalidraw.com', '✏️', '#6965db', 'Excalidraw', 'https://excalidraw.com', 'excalidraw.com', 'Excalidraw sketching, no account needed.'],
    ['tldraw', 'tldraw', 'tldraw', 'https://www.tldraw.com', '🖍️', '#2f80ed', 'tldraw', 'https://tldraw.com', 'tldraw.com', 'tldraw whiteboard.'],
    ['penpot', 'Penpot', 'penpot', 'https://design.penpot.app', '🎭', '#31efb8', 'Kaleidos', 'https://penpot.app', 'penpot.app', 'Penpot open-source design tool.'],
    ['photopea', 'Photopea', 'photopea', 'https://www.photopea.com', '🖼️', '#18a497', 'Ivan Kutskir', 'https://photopea.com', 'photopea.com', 'Photopea image editor, no account needed.'],

    // Text
    ['deepl', 'DeepL', 'deepl', 'https://www.deepl.com/translator', '🌍', '#0f2b46', 'DeepL SE', 'https://deepl.com', 'deepl.com', 'DeepL translator.'],
    ['overleaf', 'Overleaf', 'overleaf', 'https://www.overleaf.com/project', '📄', '#138a07', 'Digital Science', 'https://overleaf.com', 'overleaf.com', 'Overleaf LaTeX editor.'],
    ['cryptpad', 'CryptPad', 'cryptpad', 'https://cryptpad.fr', '🔏', '#0087ff', 'XWiki SAS', 'https://cryptpad.org', 'cryptpad.fr', 'CryptPad encrypted documents.'],

    // Speicher
    ['mega', 'MEGA', 'mega', 'https://mega.nz/fm', '🗄️', '#d9272e', 'MEGA Limited', 'https://mega.io', 'mega.nz', 'MEGA cloud storage.'],
    ['pcloud', 'pCloud', 'pcloud', 'https://my.pcloud.com', '📀', '#15a0f0', 'pCloud AG', 'https://pcloud.com', 'pcloud.com', 'pCloud cloud storage.'],

    // Lesen und soziale Netze
    ['bluesky', 'Bluesky', 'bluesky', 'https://bsky.app', '🦋', '#0085ff', 'Bluesky Social', 'https://bsky.app', 'bsky.app', 'Bluesky social network.'],
    ['reddit', 'Reddit', 'reddit', 'https://www.reddit.com', '👽', '#ff4500', 'Reddit Inc.', 'https://reddit.com', 'reddit.com', 'Reddit.'],
    ['elk', 'Elk for Mastodon', 'elk', 'https://elk.zone', '🐘', '#6364ff', 'Elk Team', 'https://elk.zone', 'elk.zone', 'Elk, a Mastodon client that works with any instance.'],
    ['feedly', 'Feedly', 'feedly', 'https://feedly.com/i/latest', '📰', '#2bb24c', 'Feedly Inc.', 'https://feedly.com', 'feedly.com', 'Feedly news reader.']
];

// Videodienste. `realtime` haelt die Ansicht im Hintergrund auf voller Rate -
// ohne das bricht ein laufendes Gespraech ab, sobald man den Dienst wechselt.
const REALTIME = [
    ['zoom', 'Zoom', 'zoom', 'https://app.zoom.us/wc/home', '🎥', '#2d8cff', 'Zoom', 'https://zoom.us', 'zoom.us', 'Zoom web client for meetings.'],
    ['google-meet', 'Google Meet', 'gmeet', 'https://meet.google.com', '📹', '#00897b', 'Google', 'https://meet.google.com', 'meet.google.com', 'Google Meet video calls.'],
    ['jitsi', 'Jitsi Meet', 'jitsi', 'https://meet.jit.si', '🗣️', '#1d76ba', 'Jitsi', 'https://jitsi.org', 'jit.si', 'Jitsi Meet open-source video conferencing.']
];

// id, Name, Diensttyp, Unterpfad, Zeichen, Farbe, Anbieter, Homepage, Favicon-Domain, Beschreibung
const SELF_HOSTED = [
    ['nextcloud', 'Nextcloud', 'nextcloud', '', '☁️', '#0082c9', 'Nextcloud GmbH', 'https://nextcloud.com', 'nextcloud.com', 'Your own Nextcloud.'],
    ['jira', 'Jira', 'jira', '', '🧭', '#0052cc', 'Atlassian', 'https://atlassian.com/software/jira', 'atlassian.com', 'Your Jira site, cloud or self-managed.'],
    ['confluence', 'Confluence', 'confluence', '/wiki', '📚', '#172b4d', 'Atlassian', 'https://atlassian.com/software/confluence', 'atlassian.com', 'Your Confluence site.'],
    ['grafana', 'Grafana', 'grafana', '', '📊', '#f46800', 'Grafana Labs', 'https://grafana.com', 'grafana.com', 'Your own Grafana.'],
    ['vaultwarden', 'Vaultwarden', 'vaultwarden', '', '🔑', '#175ddc', 'Vaultwarden', 'https://github.com/dani-garcia/vaultwarden', 'bitwarden.com', 'Your own Vaultwarden or Bitwarden server.'],
    ['home-assistant', 'Home Assistant', 'homeassistant', '', '🏠', '#41bdf5', 'Home Assistant', 'https://home-assistant.io', 'home-assistant.io', 'Your own Home Assistant.'],
    ['freshrss', 'FreshRSS', 'freshrss', '', '📰', '#ff8c00', 'FreshRSS', 'https://freshrss.org', 'freshrss.org', 'Your own FreshRSS reader.'],
    ['forgejo', 'Forgejo', 'forgejo', '', '🌱', '#fb923c', 'Forgejo', 'https://forgejo.org', 'forgejo.org', 'Your own Forgejo or Gitea.'],
    ['mattermost', 'Mattermost', 'mattermost', '', '💬', '#1e325c', 'Mattermost Inc.', 'https://mattermost.com', 'mattermost.com', 'Your own Mattermost.'],
    ['rocketchat', 'Rocket.Chat', 'rocketchat', '', '🚀', '#f5455c', 'Rocket.Chat', 'https://rocket.chat', 'rocket.chat', 'Your own Rocket.Chat.'],
    ['immich', 'Immich', 'immich', '', '🖼️', '#4250af', 'Immich', 'https://immich.app', 'immich.app', 'Your own Immich photo library.'],
    ['paperless', 'Paperless-ngx', 'paperless', '', '📑', '#17541f', 'Paperless-ngx', 'https://docs.paperless-ngx.com', 'paperless-ngx.com', 'Your own Paperless-ngx archive.']
];

const registryPath = path.join(ROOT, 'registry.json');
const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const byId = new Map(registry.extensions.map((e) => [e.id, e]));

function write(id, manifest, entry) {
    const dir = path.join(EXT, id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
    byId.set(id, entry);
}

function hosted(row, realtime) {
    const [id, name, svcType, url, icon, color, author, homepage, favDomain, description] = row;
    const service = { type: svcType, name, url, icon, color };
    if (realtime) { service.realtime = true; }
    write(id, {
        id, name, version: VERSION,
        description: `${description} Adds ${name} as a service.`,
        author, homepage, type: 'service-pack',
        services: [service],
        icon: favicon(favDomain)
    }, {
        id, name, version: VERSION, description, author,
        type: 'service-pack', manifest: `extensions/${id}/manifest.json`,
        icon: favicon(favDomain)
    });
}

function selfHosted(row) {
    const [id, name, svcType, subPath, icon, color, author, homepage, favDomain, description] = row;
    const service = { type: svcType, name, urlPrompt: true, icon, color };
    if (subPath) { service.path = subPath; }
    write(id, {
        id, name, version: VERSION,
        description: `${description} You enter the address of your installation when you add it.`,
        author, homepage, type: 'service-pack',
        services: [service],
        icon: favicon(favDomain)
    }, {
        id, name, version: VERSION, description, author,
        type: 'service-pack', manifest: `extensions/${id}/manifest.json`,
        needsUrl: true,
        icon: favicon(favDomain)
    });
}

HOSTED.forEach((r) => hosted(r, false));
REALTIME.forEach((r) => hosted(r, true));
SELF_HOSTED.forEach(selfHosted);

registry.updated = new Date().toISOString().slice(0, 10);
registry.extensions = Array.from(byId.values());
fs.writeFileSync(registryPath, JSON.stringify(registry, null, 2) + '\n');
console.log(`wrote ${HOSTED.length} hosted, ${REALTIME.length} realtime, ${SELF_HOSTED.length} self-hosted`);
console.log('registry now has', registry.extensions.length, 'extensions');
