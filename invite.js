/* MindTheClub invite pages: /add (a contact), /join (a group), /club (a club).
 *
 * One link is the invite, and this page gives every device what it needs:
 *  - Android: the Google Play badge. It first tries to open MindTheClub on the invite (an
 *    intent: link), which matters when the link was opened inside Facebook or Instagram, where
 *    App Links do not fire; without the app Android follows the fallback to the Play redirect,
 *    which carries the invite as the install referrer, so the app joins after onboarding.
 *  - Computer: a QR code of the same invite, to scan with the phone. The phone then opens the
 *    same link, and the case above takes over. The MindTheClub scanner reads it too.
 *  - iPhone / iPad: no app there yet, said plainly instead of a badge that leads nowhere.
 *
 * The QR code is drawn here, in the visitor's browser (qrcode.js, MIT): the invite never goes
 * to any other service. Names from the link are shown as text only, never as markup.
 *
 * The page says which invite it is with <body data-invite="add|join|club">.
 */
(function () {
    var SITE = 'https://www.mindtheclub.com/';
    var APP_PACKAGE = 'com.bolimot.mindtheclub';
    // The preview cards the app uploads when a club link is shared (k in the link). Clubs only:
    // a group is private and its link never carries one.
    var CARDS = 'https://firebasestorage.googleapis.com/v0/b/mindtheclub-new.firebasestorage.app/o/cards%2F';
    var LANGS = ['en', 'de', 'es', 'fr', 'id', 'it', 'pl', 'pt'];

    // {name}, {group}, {club} are shown highlighted; {inviter} as plain text.
    var TEXT = {
        en: {
            scan: "Scan with your phone's camera",
            scanHint: "Point your Android phone's camera at the code. Already have MindTheClub? You can scan it from the app too.",
            learnMore: 'Learn more about MindTheClub',
            ios: 'MindTheClub is available on Android for now.',
            haveApp: 'Already have MindTheClub?',
            openInvite: 'Open the invite',
            add: {
                named: '{name} invited you to MindTheClub',
                plain: 'Join me on MindTheClub',
                body: 'MindTheClub is a private, peer-to-peer messenger: your messages travel directly between devices, never through a server. Install the app to connect.'
            },
            join: {
                byInviter: '{inviter} invited you to {group}',
                named: 'Join {group}',
                plain: 'Join a group on MindTheClub',
                tab: 'Join {group} on MindTheClub',
                body: 'Install MindTheClub to join. When setup is done you are in the group straight away, and its members will see your name and photo. MindTheClub is a private, peer-to-peer messenger: messages travel directly between devices, never through a server.'
            },
            club: {
                named: 'Join {club}',
                plain: 'Join a club on MindTheClub',
                tab: 'Join {club} on MindTheClub',
                body: 'Install MindTheClub to join. When setup is done you are in the club straight away, and its members will see your name and photo. Nobody is added to your contacts unless you accept their request. MindTheClub is a private, peer-to-peer messenger: messages travel directly between devices, never through a server.'
            }
        },
        it: {
            scan: 'Inquadra il codice con la fotocamera del telefono',
            scanHint: "Usa la fotocamera del tuo telefono Android. Hai già MindTheClub? Puoi inquadrarlo anche dall'app.",
            learnMore: 'Scopri di più su MindTheClub',
            ios: 'Per ora MindTheClub è disponibile solo su Android.',
            haveApp: "Hai già MindTheClub?",
            openInvite: "Apri l'invito",
            add: {
                named: '{name} ti ha invitato su MindTheClub',
                plain: 'Raggiungimi su MindTheClub',
                body: "MindTheClub è un messenger privato peer-to-peer: i tuoi messaggi viaggiano direttamente tra i dispositivi, mai attraverso un server. Installa l'app per connetterti."
            },
            join: {
                byInviter: '{inviter} ti ha invitato in {group}',
                named: 'Unisciti a {group}',
                plain: 'Unisciti a un gruppo su MindTheClub',
                tab: 'Unisciti a {group} su MindTheClub',
                body: 'Installa MindTheClub per entrare. Finita la configurazione sei subito nel gruppo, e i suoi membri vedranno il tuo nome e la tua foto. MindTheClub è un messenger privato peer-to-peer: i messaggi viaggiano direttamente tra i dispositivi, mai attraverso un server.'
            },
            club: {
                named: 'Unisciti a {club}',
                plain: 'Unisciti a un club su MindTheClub',
                tab: 'Unisciti a {club} su MindTheClub',
                body: 'Installa MindTheClub per entrare. Finita la configurazione sei subito nel club, e i suoi membri vedranno il tuo nome e la tua foto. Nessuno viene aggiunto ai tuoi contatti se non accetti la sua richiesta. MindTheClub è un messenger privato peer-to-peer: i messaggi viaggiano direttamente tra i dispositivi, mai attraverso un server.'
            }
        },
        de: {
            scan: 'Mit der Handykamera scannen',
            scanHint: 'Richte die Kamera deines Android-Handys auf den Code. Du hast MindTheClub schon? Du kannst ihn auch in der App scannen.',
            learnMore: 'Mehr über MindTheClub erfahren',
            ios: 'MindTheClub gibt es vorerst nur für Android.',
            haveApp: 'Du hast MindTheClub schon?',
            openInvite: 'Einladung öffnen',
            add: {
                named: '{name} hat dich zu MindTheClub eingeladen',
                plain: 'Komm zu mir auf MindTheClub',
                body: 'MindTheClub ist ein privater Peer-to-Peer-Messenger: Deine Nachrichten gehen direkt von Gerät zu Gerät, nie über einen Server. Installiere die App, um dich zu verbinden.'
            },
            join: {
                byInviter: '{inviter} hat dich zu {group} eingeladen',
                named: 'Tritt {group} bei',
                plain: 'Tritt einer Gruppe auf MindTheClub bei',
                tab: 'Tritt {group} auf MindTheClub bei',
                body: 'Installiere MindTheClub, um beizutreten. Nach der Einrichtung bist du sofort in der Gruppe, und ihre Mitglieder sehen deinen Namen und dein Foto. MindTheClub ist ein privater Peer-to-Peer-Messenger: Nachrichten gehen direkt von Gerät zu Gerät, nie über einen Server.'
            },
            club: {
                named: 'Tritt {club} bei',
                plain: 'Tritt einem Club auf MindTheClub bei',
                tab: 'Tritt {club} auf MindTheClub bei',
                body: 'Installiere MindTheClub, um beizutreten. Nach der Einrichtung bist du sofort im Club, und seine Mitglieder sehen deinen Namen und dein Foto. Niemand wird zu deinen Kontakten hinzugefügt, wenn du seine Anfrage nicht annimmst. MindTheClub ist ein privater Peer-to-Peer-Messenger: Nachrichten gehen direkt von Gerät zu Gerät, nie über einen Server.'
            }
        },
        es: {
            scan: 'Escanéalo con la cámara de tu teléfono',
            scanHint: 'Apunta la cámara de tu teléfono Android al código. ¿Ya tienes MindTheClub? También puedes escanearlo desde la app.',
            learnMore: 'Más información sobre MindTheClub',
            ios: 'Por ahora MindTheClub solo está disponible para Android.',
            haveApp: '¿Ya tienes MindTheClub?',
            openInvite: 'Abre la invitación',
            add: {
                named: '{name} te ha invitado a MindTheClub',
                plain: 'Conéctate conmigo en MindTheClub',
                body: 'MindTheClub es un mensajero privado peer-to-peer: tus mensajes viajan directamente entre dispositivos, nunca a través de un servidor. Instala la app para conectarte.'
            },
            join: {
                byInviter: '{inviter} te ha invitado a {group}',
                named: 'Únete a {group}',
                plain: 'Únete a un grupo en MindTheClub',
                tab: 'Únete a {group} en MindTheClub',
                body: 'Instala MindTheClub para unirte. Al terminar la configuración estarás en el grupo directamente, y sus miembros verán tu nombre y tu foto. MindTheClub es un mensajero privado peer-to-peer: los mensajes viajan directamente entre dispositivos, nunca a través de un servidor.'
            },
            club: {
                named: 'Únete a {club}',
                plain: 'Únete a un club en MindTheClub',
                tab: 'Únete a {club} en MindTheClub',
                body: 'Instala MindTheClub para unirte. Al terminar la configuración estarás en el club directamente, y sus miembros verán tu nombre y tu foto. Nadie se añade a tus contactos a menos que aceptes su solicitud. MindTheClub es un mensajero privado peer-to-peer: los mensajes viajan directamente entre dispositivos, nunca a través de un servidor.'
            }
        },
        fr: {
            scan: "Scannez avec l'appareil photo de votre téléphone",
            scanHint: "Pointez l'appareil photo de votre téléphone Android vers le code. Vous avez déjà MindTheClub ? Vous pouvez aussi le scanner depuis l'application.",
            learnMore: 'En savoir plus sur MindTheClub',
            ios: 'MindTheClub est disponible sur Android pour le moment.',
            haveApp: "Vous avez déjà MindTheClub\u00a0?",
            openInvite: "Ouvrir l'invitation",
            add: {
                named: '{name} vous invite sur MindTheClub',
                plain: 'Rejoignez-moi sur MindTheClub',
                body: "MindTheClub est une messagerie privée pair-à-pair : vos messages circulent directement entre les appareils, jamais par un serveur. Installez l'application pour vous connecter."
            },
            join: {
                byInviter: '{inviter} vous invite dans {group}',
                named: 'Rejoignez {group}',
                plain: 'Rejoignez un groupe sur MindTheClub',
                tab: 'Rejoignez {group} sur MindTheClub',
                body: 'Installez MindTheClub pour rejoindre le groupe. Une fois la configuration terminée, vous êtes tout de suite dans le groupe, et ses membres verront votre nom et votre photo. MindTheClub est une messagerie privée pair-à-pair : les messages circulent directement entre les appareils, jamais par un serveur.'
            },
            club: {
                named: 'Rejoignez {club}',
                plain: 'Rejoignez un club sur MindTheClub',
                tab: 'Rejoignez {club} sur MindTheClub',
                body: "Installez MindTheClub pour rejoindre le club. Une fois la configuration terminée, vous êtes tout de suite dans le club, et ses membres verront votre nom et votre photo. Personne n'est ajouté à vos contacts sans que vous acceptiez sa demande. MindTheClub est une messagerie privée pair-à-pair : les messages circulent directement entre les appareils, jamais par un serveur."
            }
        },
        pt: {
            scan: 'Escaneie com a câmera do celular',
            scanHint: 'Aponte a câmera do seu celular Android para o código. Já tem o MindTheClub? Você também pode escanear pelo app.',
            learnMore: 'Saiba mais sobre o MindTheClub',
            ios: 'Por enquanto, o MindTheClub está disponível só para Android.',
            haveApp: 'Já tem o MindTheClub?',
            openInvite: 'Abra o convite',
            add: {
                named: '{name} convidou você para o MindTheClub',
                plain: 'Fale comigo no MindTheClub',
                body: 'O MindTheClub é um mensageiro privado peer-to-peer: suas mensagens vão direto entre os aparelhos, nunca por um servidor. Instale o app para se conectar.'
            },
            join: {
                byInviter: '{inviter} convidou você para {group}',
                named: 'Entre em {group}',
                plain: 'Entre em um grupo no MindTheClub',
                tab: 'Entre em {group} no MindTheClub',
                body: 'Instale o MindTheClub para entrar. Quando a configuração terminar, você já estará no grupo, e os membros vão ver seu nome e sua foto. O MindTheClub é um mensageiro privado peer-to-peer: as mensagens vão direto entre os aparelhos, nunca por um servidor.'
            },
            club: {
                named: 'Entre em {club}',
                plain: 'Entre em um clube no MindTheClub',
                tab: 'Entre em {club} no MindTheClub',
                body: 'Instale o MindTheClub para entrar. Quando a configuração terminar, você já estará no clube, e os membros vão ver seu nome e sua foto. Ninguém é adicionado aos seus contatos a menos que você aceite o pedido. O MindTheClub é um mensageiro privado peer-to-peer: as mensagens vão direto entre os aparelhos, nunca por um servidor.'
            }
        },
        id: {
            scan: 'Pindai dengan kamera ponsel Anda',
            scanHint: 'Arahkan kamera ponsel Android Anda ke kode ini. Sudah punya MindTheClub? Anda juga bisa memindainya dari aplikasi.',
            learnMore: 'Pelajari lebih lanjut tentang MindTheClub',
            ios: 'Untuk saat ini MindTheClub hanya tersedia di Android.',
            haveApp: 'Sudah punya MindTheClub?',
            openInvite: 'Buka undangan',
            add: {
                named: '{name} mengundang Anda ke MindTheClub',
                plain: 'Bergabunglah dengan saya di MindTheClub',
                body: 'MindTheClub adalah messenger pribadi peer-to-peer: pesan Anda dikirim langsung antar perangkat, tidak pernah melalui server. Instal aplikasinya untuk terhubung.'
            },
            join: {
                byInviter: '{inviter} mengundang Anda ke {group}',
                named: 'Gabung ke {group}',
                plain: 'Gabung ke grup di MindTheClub',
                tab: 'Gabung ke {group} di MindTheClub',
                body: 'Instal MindTheClub untuk bergabung. Setelah penyiapan selesai, Anda langsung masuk ke grup, dan anggotanya akan melihat nama dan foto Anda. MindTheClub adalah messenger pribadi peer-to-peer: pesan dikirim langsung antar perangkat, tidak pernah melalui server.'
            },
            club: {
                named: 'Gabung ke {club}',
                plain: 'Gabung ke klub di MindTheClub',
                tab: 'Gabung ke {club} di MindTheClub',
                body: 'Instal MindTheClub untuk bergabung. Setelah penyiapan selesai, Anda langsung masuk ke klub, dan anggotanya akan melihat nama dan foto Anda. Tidak ada yang ditambahkan ke kontak Anda kecuali Anda menerima permintaannya. MindTheClub adalah messenger pribadi peer-to-peer: pesan dikirim langsung antar perangkat, tidak pernah melalui server.'
            }
        },
        pl: {
            scan: 'Zeskanuj aparatem w telefonie',
            scanHint: 'Skieruj aparat telefonu z Androidem na kod. Masz już MindTheClub? Możesz go też zeskanować w aplikacji.',
            learnMore: 'Dowiedz się więcej o MindTheClub',
            ios: 'Na razie MindTheClub jest dostępny tylko na Androida.',
            haveApp: 'Masz już MindTheClub?',
            openInvite: 'Otwórz zaproszenie',
            add: {
                named: '{name} zaprasza Cię do MindTheClub',
                plain: 'Dołącz do mnie w MindTheClub',
                body: 'MindTheClub to prywatny komunikator peer-to-peer: Twoje wiadomości trafiają bezpośrednio między urządzeniami, nigdy przez serwer. Zainstaluj aplikację, aby się połączyć.'
            },
            join: {
                byInviter: '{inviter} zaprasza Cię do grupy {group}',
                named: 'Dołącz do grupy {group}',
                plain: 'Dołącz do grupy w MindTheClub',
                tab: 'Dołącz do grupy {group} w MindTheClub',
                body: 'Zainstaluj MindTheClub, aby dołączyć. Po konfiguracji od razu jesteś w grupie, a jej członkowie zobaczą Twoje imię i zdjęcie. MindTheClub to prywatny komunikator peer-to-peer: wiadomości trafiają bezpośrednio między urządzeniami, nigdy przez serwer.'
            },
            club: {
                named: 'Dołącz do klubu {club}',
                plain: 'Dołącz do klubu w MindTheClub',
                tab: 'Dołącz do klubu {club} w MindTheClub',
                body: 'Zainstaluj MindTheClub, aby dołączyć. Po konfiguracji od razu jesteś w klubie, a jego członkowie zobaczą Twoje imię i zdjęcie. Nikt nie zostanie dodany do Twoich kontaktów, jeśli nie przyjmiesz jego prośby. MindTheClub to prywatny komunikator peer-to-peer: wiadomości trafiają bezpośrednio między urządzeniami, nigdy przez serwer.'
            }
        }
    };

    // The invite each page carries: the parameters the app reads, in the order it writes them.
    var INVITES = {
        add: { keys: ['n', 'u', 'b', 'f'], valid: function (p) { return /^[A-Za-z0-9_-]{1,128}$/.test(p.u || ''); } },
        join: { keys: ['g', 'n', 'i'], valid: function (p) { return /^group[A-Za-z0-9_-]{1,95}$/.test(p.g || ''); } },
        club: { keys: ['c', 'n'], valid: function (p) { return /^[A-Za-z0-9_-]{1,100}$/.test(p.c || ''); } }
    };

    var kind = document.body.getAttribute('data-invite');
    var invite = INVITES[kind];
    if (!invite) return;

    // ---- Language: the visitor's earlier choice on the site, else the browser's. ----
    function pickLang() {
        var stored = null;
        try { stored = localStorage.getItem('mtc_lang'); } catch (e) {}
        if (stored && LANGS.indexOf(stored) !== -1) return stored;
        var wanted = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
        for (var i = 0; i < wanted.length; i++) {
            var code = String(wanted[i] || '').toLowerCase().split('-')[0];
            if (code === 'in') code = 'id';   // older Android names Indonesian "in"
            if (LANGS.indexOf(code) !== -1) return code;
        }
        return 'en';
    }
    var lang = pickLang();
    var t = TEXT[lang];
    var tk = t[kind];
    document.documentElement.lang = lang;

    // ---- The invite in the link ----
    var query = new URLSearchParams(location.search);
    var params = {};
    invite.keys.forEach(function (k) {
        var v = query.get(k);
        if (v !== null) params[k] = v;
    });
    var hasInvite = invite.valid(params);

    // Same form as the app's links (Uri.Builder: spaces as %20), so every reader parses it the
    // same way, without the tracking tags a social network adds: a shorter link, an easier QR.
    function inviteLink() {
        return SITE + kind + '?' + inviteQuery();
    }

    function inviteQuery() {
        var parts = [];
        invite.keys.forEach(function (k) {
            if (params[k] !== undefined) parts.push(k + '=' + encodeURIComponent(params[k]));
        });
        return parts.join('&');
    }

    // Remembered for a week, in this browser only: a visitor who reads "Learn more" first and
    // installs from another page of the site still brings the invite along, because go-play.html
    // attaches it to the install. Only the latest invite is kept.
    if (hasInvite) {
        try {
            localStorage.setItem('mtc_invite', JSON.stringify({ q: inviteQuery(), t: Date.now() }));
        } catch (e) {}
    }

    // ---- Texts ----
    function fill(el, template, values) {
        if (!el) return;
        el.textContent = '';
        template.split(/(\{\w+\})/).forEach(function (piece) {
            var m = /^\{(\w+)\}$/.exec(piece);
            if (!m) {
                if (piece) el.appendChild(document.createTextNode(piece));
                return;
            }
            var value = values[m[1]] || '';
            if (m[1] === 'inviter') {
                el.appendChild(document.createTextNode(value));
            } else {
                var span = document.createElement('span');
                span.className = 'name';
                span.textContent = value;
                el.appendChild(span);
            }
        });
    }

    var title = document.getElementById('title');
    var name = (params.n || '').trim().slice(0, 60);
    var inviter = (params.i || '').trim().slice(0, 40);
    if (kind === 'add') {
        if (name) fill(title, tk.named, { name: name.slice(0, 40) });
        else fill(title, tk.plain, {});
        document.title = title.textContent;
    } else if (kind === 'join') {
        if (name && inviter) fill(title, tk.byInviter, { inviter: inviter, group: name });
        else if (name) fill(title, tk.named, { group: name });
        else fill(title, tk.plain, {});
        document.title = name ? tk.tab.replace('{group}', name) : tk.plain;
    } else {
        if (name) fill(title, tk.named, { club: name });
        else fill(title, tk.plain, {});
        document.title = name ? tk.tab.replace('{club}', name) : tk.plain;
    }

    var body = document.getElementById('inviteText');
    if (body) body.textContent = tk.body;

    var home = lang === 'en' ? '../index.html' : '../' + lang + '/index.html';
    var backLink = document.querySelector('.back-link');
    if (backLink) {
        backLink.textContent = '← ' + t.learnMore;
        backLink.setAttribute('href', home);
    }

    // ---- The club's own card ----
    // The picture the sharing phone drew (picture, name, description, members) and Facebook & co.
    // show under the link, here in place of the logo, so the visitor lands on what they saw. No
    // card, or one that does not load: the logo stays.
    var cardId = query.get('k') || '';
    var logo = document.querySelector('.add-icon');
    if (hasInvite && kind === 'club' && logo && /^[0-9a-f]{32}$/.test(cardId)) {
        var card = new Image();
        card.className = 'invite-card';
        card.alt = name;
        card.width = 1200;
        card.height = 630;
        card.onload = function () { logo.parentNode.replaceChild(card, logo); };
        card.src = CARDS + cardId + '.jpg?alt=media';
    }

    // ---- The device ----
    var ua = navigator.userAgent || '';
    var isAndroid = /Android/i.test(ua);
    // iPadOS reports itself as a Mac: a Mac with a touch screen is an iPad.
    var isIos = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);

    var cta = document.querySelector('.add-cta');
    var badge = cta && cta.querySelector('a.gp-badge');

    if (isAndroid) {
        if (!badge) return;
        // The whole query, tracking tags included, rides to the Play redirect as before.
        var playPage = new URL('../go-play.html' + location.search, location.href).href;
        badge.setAttribute('href', playPage);
        if (hasInvite) {
            var link = inviteLink();
            var appLink = 'intent://' + link.slice('https://'.length) +
                '#Intent;scheme=https;package=' + APP_PACKAGE + ';' +
                'S.browser_fallback_url=' + encodeURIComponent(playPage) + ';end';
            badge.setAttribute('href', appLink);
            // The same link, worded for whoever already has the app: a badge that says
            // "Get it on Google Play" does not tell them it opens their invite.
            var open = document.getElementById('inviteOpen');
            var openLink = document.getElementById('inviteOpenLink');
            if (open && openLink) {
                open.insertBefore(document.createTextNode(t.haveApp + ' '), openLink);
                openLink.textContent = t.openInvite;
                openLink.setAttribute('href', appLink);
                open.hidden = false;
            }
        }
        return;
    }

    if (isIos) {
        if (cta) cta.hidden = true;
        var ios = document.getElementById('inviteIos');
        if (ios) {
            ios.textContent = t.ios;
            ios.hidden = false;
        }
        return;
    }

    // A computer: the QR code of the invite, and "Learn more" right under it.
    if (!hasInvite || typeof qrcode !== 'function') return;
    var box = document.getElementById('inviteQr');
    var code = document.getElementById('inviteQrCode');
    if (!box || !code) return;
    try {
        var qr = qrcode(0, 'M');   // 0: the smallest size that holds the link
        qr.addData(inviteLink(), 'Byte');
        qr.make();
        code.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
    } catch (e) {
        return;   // the page stays as it is: badge and link
    }
    document.getElementById('inviteQrTitle').textContent = t.scan;
    document.getElementById('inviteQrHint').textContent = t.scanHint;
    var more = document.getElementById('inviteQrMore');
    more.textContent = t.learnMore;
    more.setAttribute('href', home);
    // A new tab: the page with the QR code stays open, to scan once they have read.
    more.setAttribute('target', '_blank');
    more.setAttribute('rel', 'noopener');

    if (cta) cta.hidden = true;
    var bottom = document.querySelector('.back-link-container');
    if (bottom) bottom.hidden = true;
    box.hidden = false;
})();
