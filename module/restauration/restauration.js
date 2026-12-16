/* Module Va'a : remplace ce qui dépendait de Flash, sans rien changer d'autre.
   1. Le lecteur de son (7 petits fichiers .swf) : mêmes dessins, mêmes places, même comportement.
   2. La vidéo des fouilles de Fa'ahia.
   3. Les fenêtres : si le navigateur les bloque, elles s'ouvrent dans la page. */
(function () {
	var SVG = 'http://www.w3.org/2000/svg';
	function el(n, a) { var e = document.createElementNS(SVG, n); for (var k in a) e.setAttribute(k, a[k]); return e; }

	/* ---------- 1. son ---------- */
	/* tracés relevés dans le .swf d'origine (scène de 60 x 30) */
	var LIRE = ['M6.05 0L-3.1 6L-3.1 -6Z', 'M6.65 -0.05L-3.4 6.55L-3.4 -6.65Z', 19.6, 'Lire le son'];
	var PAUSE = ['M4.5 -4.8V4.9H1.5V-4.8ZM-1.5 -4.8V4.9H-4.5V-4.8Z', 'M5.25 -5.3V5.4H1.95V-5.3ZM-1.75 -5.3V5.4H-5.05V-5.3Z', 39.9, 'Mettre le son en pause'];
	function son(boite) {
		var a = new Audio(boite.getAttribute('data-son')), attente = false;
		a.loop = true;
		function geste(e) { oublier(); if (!(e.target.closest && e.target.closest('[data-pause]'))) jouer(); }
		function oublier() { if (attente) { attente = false; ['pointerup', 'keydown'].forEach(function (t) { document.removeEventListener(t, geste, true); }); } }
		function jouer() {
			var p = a.play();
			if (p) p.then(oublier, function (e) {
				/* les navigateurs actuels attendent un premier clic avant de jouer un son */
				if (e.name === 'NotAllowedError' && !attente) { attente = true; ['pointerup', 'keydown'].forEach(function (t) { document.addEventListener(t, geste, true); }); }
			});
		}
		if (!boite.hasAttribute('hidden')) {
			var s = el('svg', { width: 50, height: 30, viewBox: '0 0 60 30', style: 'display:block' });
			[[LIRE, function () { oublier(); jouer(); }], [PAUSE, function () { oublier(); a.pause(); }]].forEach(function (b, i) {
				var d = b[0], g = el('g', { transform: 'translate(' + d[2] + ' 13.35) scale(.676)', role: 'button', tabindex: 0, 'aria-label': d[3], style: 'cursor:pointer;outline:none' });
				if (i) g.setAttribute('data-pause', '');
				var f = el('path', { d: d[0], fill: '#afa973' }), c = el('circle', { r: 10.8, fill: 'none', stroke: '#afa973', 'stroke-width': 3 });
				g.appendChild(el('circle', { r: 14, fill: 'transparent' })); g.appendChild(c); g.appendChild(f);
				function clair() { f.setAttribute('d', d[1]); f.setAttribute('fill', '#cccccc'); c.setAttribute('r', 11.9); c.setAttribute('stroke', '#cccccc'); }
				function normal() { f.setAttribute('d', d[0]); f.setAttribute('fill', '#afa973'); c.setAttribute('r', 10.8); c.setAttribute('stroke', '#afa973'); }
				g.addEventListener('mousedown', normal); g.addEventListener('mouseup', clair); g.addEventListener('mouseenter', clair); g.addEventListener('focus', clair);
				g.addEventListener('mouseleave', normal); g.addEventListener('blur', normal);
				g.addEventListener('click', b[1]);
				g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b[1](); } });
				s.appendChild(g);
			});
			boite.appendChild(s);
		}
		window.vaaSon = a;
		jouer();
	}

	/* ---------- 2. vidéo ---------- */
	function video(boite) {
		var nom = boite.getAttribute('data-video'), v = document.createElement('video'), src = document.createElement('source');
		v.controls = true; v.autoplay = true; v.width = 300; v.style.cssText = 'display:none;margin:0 auto;max-height:300px';
		src.src = nom + '.mp4'; src.type = 'video/mp4';
		var t = document.createElement('div');
		t.style.cssText = 'display:none;box-sizing:border-box;width:320px;margin:0 auto;padding:16px 20px 18px;border:1px solid #C3BD9A;color:#C3BD9A;text-align:left;line-height:17px';
		[['strong', 'Vidéo non disponible'],
		 ['p', "Ce module a été mis en ligne en 2006 sur le site du musée du quai Branly. Les sites qui l'hébergeaient ne répondent plus et leurs liens sont rompus."],
		 ['p', "Il a été reconstitué en 2026 à partir des archives du web. La vidéo des fouilles de Fa'ahia n'y avait pas été conservée et les recherches menées pour la retrouver n'ont pas abouti."]
		].forEach(function (x) { var e = document.createElement(x[0]); e.textContent = x[1]; if (x[0] === 'p') e.style.margin = '10px 0 0'; t.appendChild(e); });
		src.onerror = function () { v.remove(); t.style.display = 'block'; };
		v.onloadedmetadata = function () { v.style.display = 'block'; };
		v.appendChild(src); boite.appendChild(v); boite.appendChild(t);
	}

	/* ---------- 3. fenêtres ---------- */
	var ouvrir = window.open;
	function dansLaPage(url, options) {
		var m = /width=(\d+)/.exec(options || ''), n = /height=(\d+)/.exec(options || '');
		if (!m || !n) { location.href = url; return; }
		var fond = document.createElement('div'), cadre = document.createElement('div'), f = document.createElement('iframe'), x = document.createElement('button'), avant = document.activeElement;
		fond.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(0,0,40,.75);display:flex;align-items:center;justify-content:center';
		cadre.setAttribute('role', 'dialog'); cadre.setAttribute('aria-modal', 'true');
		cadre.style.cssText = 'width:' + m[1] + 'px;max-width:100%;height:' + (+n[1] + 34) + 'px;max-height:100%;display:flex;flex-direction:column;background:#000066;border:1px solid #C3BD9A;box-sizing:border-box';
		x.type = 'button'; x.textContent = 'Fermer ×';
		x.style.cssText = 'align-self:flex-end;border:0;background:none;color:#C3BD9A;font:bold 13px "Trebuchet MS",Verdana,sans-serif;padding:8px 12px;cursor:pointer';
		f.src = url; f.title = 'Fenêtre'; f.style.cssText = 'flex:1;border:0;width:100%';
		function fermer() { fond.remove(); document.removeEventListener('keydown', touche); if (avant && avant.focus) avant.focus(); }
		function touche(e) { if (e.key === 'Escape') fermer(); }
		x.onclick = fermer; fond.onclick = function (e) { if (e.target === fond) fermer(); }; document.addEventListener('keydown', touche);
		f.onload = function () { try { f.title = f.contentDocument.title; f.contentWindow.document.addEventListener('keydown', touche); } catch (e) {} };
		cadre.appendChild(x); cadre.appendChild(f); fond.appendChild(cadre); document.body.appendChild(fond); x.focus();
	}
	window.open = function (url, nom, options) {
		var w = null, petit = window.matchMedia && matchMedia('(pointer: coarse) and (hover: none)').matches;
		if (!petit || !options) { try { w = ouvrir.call(window, url, nom, options); } catch (e) {} }
		if (!w) dansLaPage(url, options);
		else { try { w.focus(); } catch (e) {} }
		return w;
	};

	document.addEventListener('DOMContentLoaded', function () {
		var i, l = document.querySelectorAll('[data-son]');
		for (i = 0; i < l.length; i++) son(l[i]);
		if ((l = document.getElementById('videoVaa'))) video(l);
	});
})();
