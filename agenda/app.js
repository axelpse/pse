/* ============================================================
   MON AGENDA PSE
   ------------------------------------------------------------
   - L'emploi du temps et la progression viennent d'un fichier
     de données (agenda_pse_donnees.json) importé une fois.
   - Tout reste dans le stockage local du téléphone : aucun
     compte, aucun envoi vers un service extérieur.
   - Recalage : chaque cours réel de la classe « consomme » la
     prochaine séance non faite. Un cours annulé ou une séance
     à finir décale toute la suite d'un cours.
   ============================================================ */
(function () {
  "use strict";

  var CLE_DONNEES = "agendaPSE.donnees";
  var CLE_ETAT = "agendaPSE.etat";
  var JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
  var JOURS_C = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var MOIS_C = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];

  var D = null;      // données importées
  var E = null;      // état (cases cochées, cours validés…)
  var cacheCr = {};  // créneaux par classe

  /* ---------- outils ---------- */
  function $(s) { return document.querySelector(s); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function multi(t) { return esc(t).replace(/\n/g, "<br>"); }
  function maintenant() {
    var p = new URLSearchParams(location.search).get("maintenant");
    return p ? new Date(p) : new Date();
  }
  function ymd(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dateDe(iso, h) {
    var p = iso.split("-"); var t = (h || "00:00").split(":");
    return new Date(+p[0], +p[1] - 1, +p[2], +t[0], +t[1]);
  }
  function plusJours(iso, n) { var d = dateDe(iso); d.setDate(d.getDate() + n); return ymd(d); }
  function jourSem(d) { return (d.getDay() + 6) % 7; }
  function dateLongue(d) { return JOURS[jourSem(d)] + " " + d.getDate() + " " + MOIS[d.getMonth()]; }
  function dateCourte(d) { return JOURS_C[jourSem(d)] + " " + d.getDate() + " " + MOIS_C[d.getMonth()]; }
  function heure(h) { return h.replace(":", "h"); }
  function duree(ms) {
    var m = Math.round(ms / 60000);
    if (m < 60) return m + " min";
    var h = Math.floor(m / 60), r = m % 60;
    if (h < 24) return h + " h" + (r ? " " + ("0" + r).slice(-2) : "");
    var j = Math.round(h / 24); return j + " jour" + (j > 1 ? "s" : "");
  }
  function toast(t) { var el = $("#toast"); el.textContent = t; el.className = "vu"; clearTimeout(toast.t); toast.t = setTimeout(function () { el.className = ""; }, 2200); }

  /* ---------- stockage ---------- */
  function charger() {
    try { D = JSON.parse(localStorage.getItem(CLE_DONNEES)); } catch (e) { D = null; }
    try { E = JSON.parse(localStorage.getItem(CLE_ETAT)); } catch (e) { E = null; }
    if (D) preparer();
  }
  /* ---------- synchronisation (données chiffrées en ligne) ----------
     Le fichier donnees.chiffre.json est public mais illisible sans le mot
     de passe, qui reste dans ce téléphone. */
  var CLE_SYNC = "agendaPSE.sync";
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function dechiffrer(f, mdp) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(mdp), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(f.sel), iterations: f.iter, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    }).then(function (cle) {
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(f.iv) }, cle, b64(f.donnees));
    }).then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
  }
  function synchroniser(mdp, silencieux) {
    var s = null; try { s = JSON.parse(localStorage.getItem(CLE_SYNC)); } catch (e) { }
    mdp = mdp || (s && s.mdp); if (!mdp || !window.crypto || !crypto.subtle) return Promise.resolve(false);
    return fetch("donnees.chiffre.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("fichier en ligne introuvable"); return r.json();
    }).then(function (f) {
      if (s && s.mdp === mdp && s.version === f.version && D) return false;
      return dechiffrer(f, mdp).then(function (obj) {
        localStorage.setItem(CLE_SYNC, JSON.stringify({ mdp: mdp, version: f.version, le: new Date().toISOString() }));
        importerDonnees(obj, true);
        if (s && s.version && s.version !== f.version) toast("Agenda mis à jour ✓");
        return true;
      }, function () { throw new Error("mot de passe incorrect"); });
    }).catch(function (e) { if (!silencieux) toast("Synchronisation impossible : " + e.message); return false; });
  }

  function sauver() { localStorage.setItem(CLE_ETAT, JSON.stringify(E)); cacheCr = {}; }

  function preparer() {
    D.idxSem = {}; D.semaines.forEach(function (s, i) { D.idxSem[s.num] = i; });
    D.parId = {}; D.seanceParId = {};
    D.classes.forEach(function (c) {
      D.parId[c.id] = c;
      c.seances.forEach(function (s) { s.classe = c.id; s.idx = D.idxSem[s.semaine]; D.seanceParId[s.id] = s; });
    });
  }

  function lundiDe(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - jourSem(x)); return ymd(x); }
  function idxSemaineDe(d) {
    var l = lundiDe(d);
    for (var i = 0; i < D.semaines.length; i++) if (D.semaines[i].lundi === l) return i;
    if (l < D.semaines[0].lundi) return -1;
    return D.semaines.length;
  }

  function etatNeuf(donnees) {
    // Les séances prévues avant la semaine en cours sont cochées « faites » au départ
    // (la v8 les donne comme réalisées). On peut les décocher dans la fiche de la classe.
    var now = maintenant(), cur = idxSemaineDe(now);
    var e = { version: 1, depuis: lundiDe(now), seances: {}, creneaux: {}, ajouts: [], notes: {} };
    donnees.classes.forEach(function (c) {
      c.seances.forEach(function (s) {
        if (donnees.idxSem[s.semaine] < cur) e.seances[s.id] = { statut: "fait", auto: true };
      });
    });
    return e;
  }

  /* ---------- créneaux (cours réels d'après Pronote) ---------- */
  function creneaux(c) {
    if (cacheCr[c.id]) return cacheCr[c.id];
    var liste = [];
    D.semaines.forEach(function (s, i) {
      var code = c.calendrier[i] || "";
      if (code.charAt(0) !== "C" || !s.ab) return;
      var sl = c[s.ab];
      var jour = plusJours(s.lundi, sl.jour);
      liste.push({ classe: c.id, date: jour, debut: sl.debut, fin: sl.fin, salle: sl.salle, ab: s.ab, sem: i });
    });
    (E.ajouts || []).forEach(function (a) {
      if (a.classe !== c.id) return;
      liste.push({ classe: c.id, date: a.date, debut: a.debut, fin: a.fin, salle: a.salle || "", ajout: true, sem: idxSemaineDe(dateDe(a.date)) });
    });
    liste.forEach(function (k) { k.cle = k.classe + "|" + k.date + "|" + k.debut; k.t0 = dateDe(k.date, k.debut); k.t1 = dateDe(k.date, k.fin); });
    liste.sort(function (a, b) { return a.t0 - b.t0; });
    cacheCr[c.id] = liste;
    return liste;
  }

  function aFaire(c) { return c.seances.filter(function (s) { return !E.seances[s.id]; }); }

  // Projection : chaque cours non encore validé reçoit la prochaine séance à faire.
  function projection(c) {
    var now = maintenant();
    var file = aFaire(c);
    var cr = creneaux(c).filter(function (k) { return k.date >= E.depuis && !E.creneaux[k.cle]; });
    var res = cr.map(function (k, i) {
      return { cr: k, seance: file[i] || null, passe: k.t1 < now, enCours: k.t0 <= now && now <= k.t1 };
    });
    return { liste: res, file: file, futurs: res.filter(function (x) { return !x.passe; }).length };
  }

  function bilan(c) {
    var now = maintenant(), cur = idxSemaineDe(now);
    var p = projection(c);
    var retard = p.file.filter(function (s) { return s.idx < cur; }).length;
    var horsDelai = Math.max(0, p.file.length - p.futurs);
    var faites = c.seances.filter(function (s) { return E.seances[s.id] && E.seances[s.id].statut === "fait"; }).length;
    return { retard: retard, horsDelai: horsDelai, faites: faites, total: c.seances.length, proj: p };
  }

  function seanceDuCreneau(k) {
    var c = D.parId[k.classe];
    var p = projection(c);
    for (var i = 0; i < p.liste.length; i++) if (p.liste[i].cr.cle === k.cle) return p.liste[i];
    return null;
  }

  // Tous les cours (toutes classes) à partir d'une date
  function tousCreneaux() {
    var l = [];
    D.classes.forEach(function (c) { l = l.concat(creneaux(c)); });
    l.sort(function (a, b) { return a.t0 - b.t0; });
    return l;
  }

  /* ---------- actions ---------- */
  function valider(cle, issue) {
    var parts = cle.split("|"), c = D.parId[parts[0]];
    var p = projection(c), item = null;
    p.liste.forEach(function (x) { if (x.cr.cle === cle) item = x; });
    if (!item) return;
    var sid = item.seance ? item.seance.id : null;
    E.creneaux[cle] = { issue: issue, seance: sid, le: new Date().toISOString() };
    if (issue === "fait" && sid) E.seances[sid] = { statut: "fait", le: item.cr.date };
    sauver();
    toast(issue === "fait" ? "Séance cochée : faite ✓" : issue === "afinir" ? "La séance sera reprise au prochain cours" : "Cours annulé : la suite est décalée d'un cours");
    rendre();
  }
  function annulerValidation(cle) {
    var v = E.creneaux[cle]; if (!v) return;
    if (v.issue === "fait" && v.seance && E.seances[v.seance] && !E.seances[v.seance].auto) delete E.seances[v.seance];
    delete E.creneaux[cle]; sauver(); rendre();
  }
  function statutSeance(id, statut) {
    if (statut) E.seances[id] = { statut: statut, le: ymd(maintenant()) };
    else delete E.seances[id];
    sauver();
  }

  /* ---------- affichage commun ---------- */
  function badgeClasse(c) {
    var n = c.niveau.indexOf("CAP 1") === 0 ? "c1" : c.niveau.indexOf("CAP 2") === 0 ? "ct" : c.niveau.indexOf("2nde") === 0 ? "b2" : c.niveau.indexOf("1re") === 0 ? "b1" : "uf";
    return '<span class="cl ' + n + '">' + esc(c.id) + "</span>";
  }
  function etiquetteRetard(b) {
    if (!b.total) return '<span class="et neutre">sans progression</span>';
    if (b.retard > 0) return '<span class="et retard">⚠ ' + b.retard + " séance" + (b.retard > 1 ? "s" : "") + " en retard</span>";
    return '<span class="et ok">✓ à jour</span>';
  }
  function nomSemaine(i) {
    var s = D.semaines[i]; if (!s) return "";
    var l = dateDe(s.lundi), v = dateDe(plusJours(s.lundi, 4));
    return "S" + s.num + (s.ab ? " · semaine " + s.ab : "") + " · du " + l.getDate() + " " + MOIS_C[l.getMonth()] + " au " + v.getDate() + " " + MOIS_C[v.getMonth()];
  }
  function resumeSeance(s, avecSupports) {
    if (!s) return '<p class="vide">Plus de séance prévue dans la progression pour cette classe.</p>';
    var h = '<div class="theme">' + esc(s.theme) + "</div>";
    if (s.titre) h += '<div class="titre">' + esc(s.titre) + "</div>";
    if (s.problematique) h += '<div class="pb">« ' + esc(s.problematique.replace(/^«\s*|\s*»$/g, "")) + " »</div>";
    if (avecSupports && s.supports) h += '<div class="prendre"><b>📦 À prendre :</b> ' + multi(s.supports) + "</div>";
    if (avecSupports) h += (s.documents && s.documents.length ? '<div class="docs">' + s.documents.map(function (d) {
      return '<a class="doc" data-doc="' + esc(d.f) + '" data-type="' + d.type + '" data-fichier="' + esc(d.fichier) + '" target="_blank" rel="noopener">' + (d.type === "pdf" ? "📄 " : "✅ ") + esc(d.nom) + ' <span class="etat">…</span></a>'; }).join("") + "</div>" : "") +
      (aPdf(s) ? "" : '<div class="manque">⚠ PDF manquant pour cette séance</div>');
    h += '<a class="lien" href="#/seance/' + encodeURIComponent(s.id) + '">Voir la fiche de la séance ›</a>';
    return h;
  }
  function boutonsValider(cle) {
    return '<div class="actions">' +
      '<button class="b ok" data-val="fait" data-cle="' + esc(cle) + '">✓ Faite</button>' +
      '<button class="b moyen" data-val="afinir" data-cle="' + esc(cle) + '">À finir</button>' +
      '<button class="b non" data-val="annule" data-cle="' + esc(cle) + '">Cours annulé</button></div>';
  }
  function carteCours(x, titreCarte, grand) {
    var k = x.cr, c = D.parId[k.classe];
    var h = '<section class="carte' + (grand ? " grande" : "") + (x.enCours ? " encours" : "") + '">';
    if (titreCarte) h += '<div class="surtitre">' + titreCarte + "</div>";
    h += '<div class="ligne1">' + badgeClasse(c) + '<span class="hor">' + heure(k.debut) + "–" + heure(k.fin) + "</span>" +
      (k.salle ? '<span class="salle">Salle ' + esc(k.salle) + "</span>" : "") + "</div>";
    if (c.groupe) h += '<div class="groupe">' + esc(c.groupe) + "</div>";
    if (!c.seances.length) h += '<p class="vide">Pas de progression pour ce groupe dans la v8.</p>';
    else h += resumeSeance(x.seance, grand);
    if ((x.passe || x.enCours) && c.seances.length) h += boutonsValider(k.cle);
    h += "</section>";
    return h;
  }

  /* ---------- pages ---------- */
  function pageAccueilVide() {
    $("#haut").innerHTML = "<h1>Mon agenda PSE</h1>";
    return '<section class="carte grande"><div class="titre">Bienvenue 👋</div>' +
      "<p>Pour commencer, importe le fichier <b>agenda_pse_donnees.json</b> (ton emploi du temps Pronote et ta progression annuelle).</p>" +
      "<p>Il reste dans ce téléphone : rien n'est envoyé sur Internet.</p>" +
      '<input type="password" id="mdpSync" placeholder="Mot de passe de l\'agenda" autocomplete="current-password" class="champ-mdp">' +
      '<button class="b ok gros" id="btnSync">🔓 Ouvrir mon agenda</button>' +
      '<p class="petit">Le mot de passe se tape une seule fois. Ensuite, l\'agenda se met à jour tout seul quand Claude modifie la progression.</p>' +
      '<label class="b">📂 Ou importer un fichier de données<input type="file" accept=".json,application/json" id="fDonnees" hidden></label>' +
      '<p class="petit">Sur iPhone : enregistre d\'abord le fichier dans l\'app Fichiers (par AirDrop ou iCloud Drive), puis choisis-le ici. Fais l\'import depuis l\'appli installée sur l\'écran d\'accueil : Safari et l\'appli ne partagent pas leurs données.</p></section>';
  }

  function pageJour() {
    var now = maintenant(), cur = idxSemaineDe(now);
    $("#haut").innerHTML = "<h1>" + esc(dateLongue(now).replace(/^./, function (m) { return m.toUpperCase(); })) + "</h1><div class='sous'>" + esc(nomSemaine(cur) || "Hors année scolaire") + "</div>";
    var h = "";
    var nr = aReporter().length;
    if (nr) h += '<a class="bandeau" href="#/pronote">📤 ' + nr + " cours coché" + (nr > 1 ? "s" : "") + " à reporter dans Pronote ›</a>";
    // 1. cours passés à valider
    var aValider = [];
    D.classes.forEach(function (c) {
      if (!c.seances.length) return;
      projection(c).liste.forEach(function (x) { if (x.passe) aValider.push(x); });
    });
    aValider.sort(function (a, b) { return a.cr.t0 - b.cr.t0; });
    if (aValider.length) {
      h += '<h2>À cocher <span class="nb">' + aValider.length + "</span></h2><p class='aide'>Ces cours sont passés. La séance prévue a-t-elle été faite ?</p>";
      aValider.forEach(function (x) {
        h += carteCours(x, dateCourte(x.cr.t0) + " · " + heure(x.cr.debut), false);
      });
    }
    // 2. en cours / prochain
    var futurs = tousCreneaux().filter(function (k) { return k.t1 >= now && k.date >= E.depuis && !E.creneaux[k.cle]; });
    if (!futurs.length) { h += '<section class="carte"><p class="vide">Plus aucun cours prévu cette année. Bonnes vacances ☀️</p></section>'; return h; }
    var premier = futurs[0], x0 = seanceDuCreneau(premier);
    var titre;
    if (x0.enCours) titre = "En cours · fin dans " + duree(premier.t1 - now);
    else if (premier.date === ymd(now)) titre = "Prochain cours · dans " + duree(premier.t0 - now);
    else titre = "Prochain cours · " + dateCourte(premier.t0) + " (dans " + duree(premier.t0 - now) + ")";
    h += "<h2>" + (x0.enCours ? "Maintenant" : "Ensuite") + "</h2>" + carteCours(x0, titre, true);
    // 3. reste de la journée du prochain cours
    var jour = premier.date;
    var reste = futurs.slice(1).filter(function (k) { return k.date === jour; });
    if (reste.length) {
      h += "<h2>" + (jour === ymd(now) ? "Plus tard aujourd'hui" : "Le même jour") + "</h2>";
      reste.forEach(function (k) { h += carteCours(seanceDuCreneau(k), null, false); });
    }
    // 4. jour de cours suivant
    var suiv = futurs.filter(function (k) { return k.date > jour; });
    if (suiv.length) {
      var j2 = suiv[0].date;
      h += "<h2>" + esc(dateLongue(dateDe(j2)).replace(/^./, function (m) { return m.toUpperCase(); })) + "</h2><div class='liste'>";
      suiv.filter(function (k) { return k.date === j2; }).forEach(function (k) {
        var x = seanceDuCreneau(k), c = D.parId[k.classe];
        h += ligneCours(x, c);
      });
      h += "</div>";
    }
    return h;
  }

  function ligneCours(x, c) {
    var k = x.cr, s = x.seance;
    var lien = s ? "#/seance/" + encodeURIComponent(s.id) : "#/classe/" + encodeURIComponent(c.id);
    return '<a class="lc" href="' + lien + '"><span class="h">' + heure(k.debut) + "</span>" + badgeClasse(c) +
      '<span class="t">' + (c.seances.length ? (s ? esc(s.theme.split(" - ")[0] + " · " + (s.titre || s.theme)) : "Progression terminée") : "Pas de progression") + "</span>" +
      (k.salle ? '<span class="s">' + esc(k.salle) + "</span>" : "") + "</a>";
  }

  function pageSemaine(i) {
    var now = maintenant();
    if (i == null || isNaN(i)) i = Math.max(0, Math.min(D.semaines.length - 1, idxSemaineDe(now)));
    var s = D.semaines[i];
    $("#haut").innerHTML = '<div class="nav-sem"><a href="#/semaine/' + Math.max(0, i - 1) + '">‹</a><div><h1>Semaine ' + s.num + "</h1><div class='sous'>" + esc(nomSemaine(i).replace(/^S\d+ · /, "")) + '</div></div><a href="#/semaine/' + Math.min(D.semaines.length - 1, i + 1) + '">›</a></div>';
    var cr = tousCreneaux().filter(function (k) { return k.sem === i; });
    var h = "";
    if (!cr.length) return '<section class="carte"><p class="vide">' + (s.ab ? "Aucun cours PSE cette semaine." : "Vacances 🌴") + "</p></section>";
    var parJour = {};
    cr.forEach(function (k) { (parJour[k.date] = parJour[k.date] || []).push(k); });
    Object.keys(parJour).sort().forEach(function (j) {
      h += "<h2" + (j === ymd(now) ? ' class="auj"' : "") + ">" + esc(dateLongue(dateDe(j)).replace(/^./, function (m) { return m.toUpperCase(); })) + "</h2><div class='liste'>";
      parJour[j].forEach(function (k) {
        var c = D.parId[k.classe], v = E.creneaux[k.cle];
        if (v) {
          var sv = v.seance && D.seanceParId[v.seance];
          var lbl = v.issue === "fait" ? "✓ " : v.issue === "afinir" ? "◐ " : "✕ annulé · ";
          h += '<a class="lc fait" href="#/classe/' + encodeURIComponent(c.id) + '"><span class="h">' + heure(k.debut) + "</span>" + badgeClasse(c) + '<span class="t">' + lbl + esc(sv ? (sv.titre || sv.theme) : "") + "</span></a>";
        } else if (k.date < E.depuis) {
          h += '<a class="lc fait" href="#/classe/' + encodeURIComponent(c.id) + '"><span class="h">' + heure(k.debut) + "</span>" + badgeClasse(c) + '<span class="t">cours passé</span></a>';
        } else h += ligneCours(seanceDuCreneau(k), c);
      });
      h += "</div>";
    });
    var hors = D.classes.filter(function (c) { var code = c.calendrier[i] || ""; return code.charAt(0) === "P"; }).map(function (c) { return c.id; });
    if (hors.length) h += '<p class="aide">En PFMP : ' + esc(hors.join(", ")) + "</p>";
    return h;
  }

  function pageClasses() {
    $("#haut").innerHTML = "<h1>Mes classes</h1><div class='sous'>Touchez une classe pour voir et cocher sa progression</div>";
    var groupes = {};
    D.classes.forEach(function (c) { (groupes[c.niveau] = groupes[c.niveau] || []).push(c); });
    var h = "";
    Object.keys(groupes).forEach(function (n) {
      h += "<h2>" + esc(n) + "</h2><div class='liste'>";
      groupes[n].forEach(function (c) {
        var b = bilan(c);
        var proch = b.proj.liste.filter(function (x) { return !x.passe; })[0];
        h += '<a class="lclasse" href="#/classe/' + encodeURIComponent(c.id) + '">' + badgeClasse(c) +
          '<div class="mil"><div>' + etiquetteRetard(b) + (b.total ? ' <span class="et neutre">' + b.faites + "/" + b.total + "</span>" : "") + "</div>" +
          (proch && proch.seance ? '<div class="prochaine">Prochaine : ' + esc(proch.seance.titre || proch.seance.theme) + "</div>" : "") +
          "</div><span class='fl'>›</span></a>";
      });
      h += "</div>";
    });
    return h;
  }

  function pageClasse(id) {
    var c = D.parId[id]; if (!c) return "<p>Classe inconnue.</p>";
    var b = bilan(c), now = maintenant(), cur = idxSemaineDe(now);
    $("#haut").innerHTML = '<a class="retour" href="#/classes">‹ Classes</a><h1>' + esc(c.id) + "</h1><div class='sous'>" + esc(c.niveau + (c.groupe ? " · " + c.groupe : "")) + "</div>";
    var h = '<section class="carte">';
    var cA = c.A, cB = c.B;
    var memes = cA.jour === cB.jour && cA.debut === cB.debut && cA.salle === cB.salle;
    h += "<div class='info'>🕘 " + (memes ? esc(JOURS[cA.jour] + " " + heure(cA.debut) + "–" + heure(cA.fin) + (cA.salle ? " · salle " + cA.salle : "")) :
      "Sem. A : " + esc(JOURS[cA.jour] + " " + heure(cA.debut) + (cA.salle ? " · " + cA.salle : "")) + "<br>Sem. B : " + esc(JOURS[cB.jour] + " " + heure(cB.debut) + (cB.salle ? " · " + cB.salle : ""))) + "</div>";
    if (c.pfmp && c.pfmp !== "—") h += "<div class='info'>🏗️ PFMP : " + esc(c.pfmp) + "</div>";
    if (c.remarques) h += "<div class='info petit'>" + esc(c.remarques) + "</div>";
    h += "<div class='info'>" + etiquetteRetard(b) + (b.total ? ' <span class="et neutre">' + b.faites + "/" + b.total + " faites</span>" : "") + "</div>";
    if (b.horsDelai) h += "<div class='alerte'>⏳ Au rythme actuel, " + b.horsDelai + " séance" + (b.horsDelai > 1 ? "s ne tiennent" : " ne tient") + " plus avant la fin de l'année. Tu peux en sauter ou en fusionner une (bouton « Sauter » dans la fiche).</div>";
    h += "</section>";
    if (!c.seances.length) {
      h += '<section class="carte"><p class="vide">Ce groupe n\'a pas d\'onglet dans la progression v8. Les cours apparaissent quand même dans l\'emploi du temps.</p></section>';
    } else {
      var proj = {}; b.proj.liste.forEach(function (x) { if (x.seance) proj[x.seance.id] = x.cr; });
      h += "<h2>Progression</h2><p class='aide'>Coche une séance quand elle est faite. Les dates « prévue le » se recalent toutes seules sur les prochains cours.</p><div class='liste'>";
      c.seances.forEach(function (s) {
        var st = E.seances[s.id], cls = "", info;
        if (st && st.statut === "fait") { cls = "fait"; info = "faite" + (st.le && !st.auto ? " le " + dateCourte(dateDe(st.le)) : ""); }
        else if (st && st.statut === "saute") { cls = "saute"; info = "sautée / fusionnée"; }
        else {
          var k = proj[s.id];
          info = k ? "prévue le " + dateCourte(k.t0) : "pas de cours disponible avant la fin d'année";
          if (s.idx < cur) cls = "retard";
          if (k && k.t0 > now && s.idx < cur) info += " · ⚠ en retard";
        }
        h += '<div class="ls ' + cls + '"><button class="case" data-case="' + esc(s.id) + '" aria-label="Cocher">' + (cls === "fait" ? "✓" : cls === "saute" ? "↷" : "") + "</button>" +
          '<a href="#/seance/' + encodeURIComponent(s.id) + '"><div class="t">' + esc(s.titre || s.theme) + "</div><div class='m'>S" + s.semaine + " dans la v8 · " + esc(info) + "</div><div class='m th'>" + esc(s.theme) + "</div></a></div>";
      });
      h += "</div>";
    }
    h += '<h2>Ajouter un cours</h2><section class="carte"><p class="aide">Un remplacement ou un cours en plus ? Il prendra la prochaine séance à faire.</p>' +
      '<div class="form"><input type="date" id="aDate" value="' + ymd(now) + '"><input type="time" id="aDebut" value="' + c.A.debut + '"><input type="time" id="aFin" value="' + c.A.fin + '"><input type="text" id="aSalle" placeholder="Salle" value="' + esc(c.A.salle) + '"></div>' +
      '<button class="b ok" id="aAjout" data-classe="' + esc(c.id) + '">＋ Ajouter ce cours</button></section>';
    var hist = Object.keys(E.creneaux).filter(function (k) { return k.indexOf(c.id + "|") === 0; }).sort().reverse();
    if (hist.length) {
      h += "<h2>Cours cochés</h2><div class='liste'>";
      hist.forEach(function (k) {
        var v = E.creneaux[k], p = k.split("|"), sv = v.seance && D.seanceParId[v.seance];
        h += '<div class="lc fait"><span class="h">' + esc(dateCourte(dateDe(p[1]))) + '</span><span class="t">' + (v.issue === "fait" ? "✓ " : v.issue === "afinir" ? "◐ à finir · " : "✕ annulé · ") + esc(sv ? (sv.titre || sv.theme) : "") + '</span><button class="mini" data-defaire="' + esc(k) + '">Annuler</button></div>';
      });
      h += "</div>";
    }
    return h;
  }

  var CHAMPS = [
    ["problematique", "Problématique"], ["objectifs", "Objectifs / savoirs essentiels"], ["cible", "Compétence ciblée"],
    ["competences", "Compétences travaillées"], ["accroche", "Situation d'accroche"], ["deroule", "Déroulé (≈ 55 min)"],
    ["activites", "Activités"], ["supports", "📦 Supports à prendre"], ["trace", "Trace écrite / à retenir"],
    ["vocabulaire", "Vocabulaire clé"], ["evaluation", "Évaluation"], ["differenciation", "Différenciation"],
    ["prerequis", "Prérequis & liens"], ["attendus", "Attendus du BO"], ["certification", "Lien certification"],
    ["contraintes", "Contraintes / calendrier"], ["observations", "Observations"]
  ];
  function pageSeance(id) {
    var s = D.seanceParId[id]; if (!s) return "<p>Séance inconnue.</p>";
    var c = D.parId[s.classe], st = E.seances[id];
    $("#haut").innerHTML = '<a class="retour" href="#/classe/' + encodeURIComponent(c.id) + '">‹ ' + esc(c.id) + "</a><h1>" + esc(s.titre || s.theme) + "</h1><div class='sous'>" + esc(s.theme) + " · S" + s.semaine + " dans la v8</div>";
    var h = '<section class="carte"><div class="actions">';
    if (st && st.statut === "fait") h += '<span class="et ok">✓ Faite</span><button class="b" data-statut="" data-id="' + esc(id) + '">Remettre à faire</button>';
    else if (st && st.statut === "saute") h += '<span class="et neutre">↷ Sautée</span><button class="b" data-statut="" data-id="' + esc(id) + '">Remettre à faire</button>';
    else h += '<button class="b ok" data-statut="fait" data-id="' + esc(id) + '">✓ Marquer faite</button><button class="b moyen" data-statut="saute" data-id="' + esc(id) + '">↷ Sauter / fusionner</button>';
    h += '</div><button class="b" data-copiercdt="' + esc(id) + '">📋 Copier le texte pour Pronote</button></section>';
    h += blocDocuments(s);
    CHAMPS.forEach(function (f) {
      if (s[f[0]]) h += '<section class="carte champ' + (f[0] === "supports" ? " prendre" : "") + '"><h3>' + f[1] + "</h3><p>" + multi(s[f[0]]) + "</p></section>";
    });
    h += '<section class="carte"><h3>📝 Mes notes</h3><textarea id="note" data-id="' + esc(id) + '" placeholder="Ce qui a marché, ce qu\'il reste à faire, élèves absents…">' + esc(E.notes[id] || "") + "</textarea></section>";
    return h;
  }

  function pageReglages() {
    $("#haut").innerHTML = "<h1>Réglages</h1>";
    var h = '<section class="carte"><h3>Données</h3><p class="petit">' + esc(D.source || "") + "<br>Fichier généré le " + esc(D.genere || "") + " · " + D.classes.length + " classes · suivi des cours depuis le " + esc(dateCourte(dateDe(E.depuis))) + "</p>" +
      '<label class="b">🔄 Mettre à jour l\'emploi du temps / la progression<input type="file" accept=".json,application/json" id="fDonnees" hidden></label>' +
      '<p class="petit">Tes cases cochées sont conservées lors d\'une mise à jour.</p>' +
      (function () { var s = null; try { s = JSON.parse(localStorage.getItem(CLE_SYNC)); } catch (e) { }
        return s ? '<p class="petit">🔄 Mise à jour automatique activée · dernière vérification réussie le ' + esc(dateCourte(new Date(s.le))) + '</p><button class="b" id="btnSyncMaj">Vérifier maintenant</button>'
          : '<input type="password" id="mdpSync" placeholder="Mot de passe de l\'agenda" class="champ-mdp"><button class="b ok" id="btnSync">🔄 Activer la mise à jour automatique</button>'; })() +
      '</section>';
    h += '<section class="carte"><h3>Documents</h3><p class="petit">Les PDF des cours sont chiffrés comme les données : ils ne s\'ouvrent qu\'avec ton mot de passe.</p><a class="b" href="#/manquants">📄 Voir les PDF manquants</a></section>';
    h += '<section class="carte"><h3>Sauvegarde</h3><p class="petit">Tout est dans ce téléphone. Fais une sauvegarde de temps en temps (avant de changer de téléphone, par exemple).</p>' +
      '<button class="b ok" id="export">💾 Enregistrer une sauvegarde</button>' +
      '<label class="b">📂 Restaurer une sauvegarde<input type="file" accept=".json,application/json" id="fSauvegarde" hidden></label></section>';
    h += '<section class="carte"><h3>Repartir de zéro</h3><p class="petit">Efface les cases cochées et les notes (l\'emploi du temps reste).</p><button class="b non" id="raz">Effacer mon suivi</button></section>';
    h += '<section class="carte"><h3>Comment ça marche</h3><p class="petit">Chaque cours réel de la classe (d\'après Pronote) prend la prochaine séance non faite de la progression. ' +
      "Après un cours, coche « Faite » : la séance suivante passe au cours d'après. « À finir » ou « Cours annulé » décalent toute la suite d'un cours. " +
      "Une séance est « en retard » quand sa semaine prévue dans la v8 est passée et qu'elle n'est pas faite.</p></section>";
    return h;
  }

  /* ---------- documents de cours (chiffrés, comme les données) ---------- */
  var promCle = null, urlsDocs = {};
  function cleDocs() {
    var s = null; try { s = JSON.parse(localStorage.getItem(CLE_SYNC)); } catch (e) { }
    if (!s || !s.mdp || !D.docs || !window.crypto || !crypto.subtle) return Promise.reject(new Error("pas de mot de passe"));
    if (!promCle) promCle = crypto.subtle.importKey("raw", new TextEncoder().encode(s.mdp), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(D.docs.sel), iterations: D.docs.iter, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    });
    return promCle;
  }
  function urlDoc(doc) {
    if (urlsDocs[doc.f]) return Promise.resolve(urlsDocs[doc.f]);
    return Promise.all([cleDocs(), fetch("docs/" + doc.f).then(function (r) { if (!r.ok) throw new Error("introuvable"); return r.arrayBuffer(); })]).then(function (x) {
      var b = new Uint8Array(x[1]);
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12) }, x[0], b.slice(12));
    }).then(function (buf) {
      var u = URL.createObjectURL(new Blob([buf], { type: doc.type === "pdf" ? "application/pdf" : "application/xml" }));
      urlsDocs[doc.f] = u; return u;
    });
  }
  function aPdf(s) { return (s.documents || []).some(function (d) { return d.type === "pdf"; }); }
  function blocDocuments(s) {
    var docs = s.documents || [];
    var h = '<section class="carte"><h3>📄 Documents de la séance</h3>';
    if (!aPdf(s)) h += '<div class="alerte">PDF manquant : envoie-le à Claude pour qu\'il l\'ajoute ici.</div>';
    if (docs.length) {
      h += '<div class="docs">';
      docs.forEach(function (d) {
        h += '<a class="doc" data-doc="' + esc(d.f) + '" data-type="' + d.type + '" data-fichier="' + esc(d.fichier) + '" target="_blank" rel="noopener">' + (d.type === "pdf" ? "📄 " : "✅ ") + esc(d.nom) + ' <span class="etat">…</span></a>';
      });
      h += "</div>";
      if (docs.some(function (d) { return d.type === "xml"; })) h += '<p class="petit">Le QCM est un fichier à importer dans Pronote (QCM › Importer › format Moodle XML), puis à donner en travail à faire. Claude peut le faire pour toi depuis ton Mac.</p>';
    }
    return h + "</section>";
  }
  function preparerLiensDocs() {
    document.querySelectorAll("a.doc[data-doc]").forEach(function (a) {
      var doc = { f: a.dataset.doc, type: a.dataset.type };
      var et = a.querySelector(".etat");
      urlDoc(doc).then(function (u) {
        a.href = u; if (doc.type !== "pdf") a.setAttribute("download", a.dataset.fichier);
        et.textContent = doc.type === "pdf" ? "ouvrir ›" : "télécharger ›";
      }, function (e) { et.textContent = e.message === "pas de mot de passe" ? "(active la mise à jour automatique dans Réglages)" : "indisponible hors connexion"; a.classList.add("off"); });
    });
  }
  function pageManquants() {
    $("#haut").innerHTML = '<a class="retour" href="#/reglages">‹ Réglages</a><h1>PDF manquants</h1><div class="sous">Séances à venir sans document, de la plus proche à la plus lointaine</div>';
    var groupes = {}, ordre = [];
    D.classes.forEach(function (c) {
      projection(c).liste.forEach(function (x) {
        var s = x.seance; if (!s || aPdf(s)) return;
        var k = s.theme + "|" + (s.titre || "");
        if (!groupes[k]) { groupes[k] = { s: s, t0: x.cr.t0, classes: [] }; ordre.push(k); }
        if (x.cr.t0 < groupes[k].t0) groupes[k].t0 = x.cr.t0;
        if (groupes[k].classes.indexOf(c.id) < 0) groupes[k].classes.push(c.id);
      });
    });
    ordre.sort(function (a, b) { return groupes[a].t0 - groupes[b].t0; });
    if (!ordre.length) return '<section class="carte"><p class="vide">Toutes les séances à venir ont leur PDF 🎉</p></section>';
    var h = '<p class="aide">' + ordre.length + " séances sans PDF. Envoie à Claude les plus proches en premier.</p><div class='liste'>";
    ordre.forEach(function (k) {
      var g = groupes[k];
      h += '<a class="ls" href="#/seance/' + encodeURIComponent(g.s.id) + '"><div><div class="t">' + esc(g.s.titre || g.s.theme) + '</div><div class="m">' + esc(g.s.theme) + "</div><div class='m'>dès le " + esc(dateCourte(g.t0)) + " · " + esc(g.classes.join(", ")) + "</div></div></a>";
    });
    return h + "</div>";
  }

  /* ---------- report dans Pronote ---------- */
  function texteCDT(s) {
    var l = [];
    l.push("Titre : " + (s.titre ? s.theme.split(" - ")[0] + " – " + s.titre : s.theme));
    var c = "Ce jour, nous avons travaillé sur " + s.theme + (s.titre ? " : " + s.titre.replace(/^\d+\.\s*/, "") : "") + ".";
    if (s.problematique) c += "\nProblématique : " + s.problematique;
    if (s.trace) c += "\nÀ retenir : " + s.trace;
    l.push("Contenu : " + c);
    return l.join("\n");
  }
  function aReporter() {
    if (!E.envoyes) E.envoyes = {};
    return Object.keys(E.creneaux).filter(function (k) { var v = E.creneaux[k]; return !E.envoyes[k] && v.seance && v.issue !== "annule"; }).sort(function (a, b) {
      return a.split("|")[1] + a.split("|")[2] < b.split("|")[1] + b.split("|")[2] ? -1 : 1;
    });
  }
  function texteEnvoi(cles) {
    var t = ["Cahier de textes Pronote à remplir (" + cles.length + " cours) :", ""];
    cles.forEach(function (k, i) {
      var p = k.split("|"), v = E.creneaux[k], s = D.seanceParId[v.seance], c = D.parId[p[0]];
      var sl = creneaux(c).filter(function (x) { return x.cle === k; })[0];
      t.push("— " + (i + 1) + ". " + p[0] + " · " + dateLongue(dateDe(p[1])) + " · " + heure(p[2]) + (sl ? "–" + heure(sl.fin) : "") + (v.issue === "afinir" ? " · séance commencée, à finir" : ""));
      t.push(texteCDT(s));
      if (E.notes[s.id]) t.push("Ma note : " + E.notes[s.id]);
      t.push("");
    });
    return t.join("\n");
  }
  function copier(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(txt).then(function () { toast("Copié ✓ Colle-le dans la conversation avec Claude"); }, function () { montrerTexte(txt); });
    montrerTexte(txt);
  }
  function montrerTexte(txt) { var ta = document.getElementById("texteEnvoi"); if (ta) { ta.value = txt; ta.style.display = "block"; ta.select(); } toast("Sélectionne le texte et copie-le"); }
  function pagePronote() {
    $("#haut").innerHTML = '<a class="retour" href="#/">‹ Aujourd\'hui</a><h1>Reporter dans Pronote</h1><div class="sous">Les cours cochés pas encore reportés dans le cahier de textes</div>';
    var cles = aReporter();
    if (!cles.length) return '<section class="carte"><p class="vide">Tout est à jour : aucun cours coché à reporter.</p></section>';
    var h = '<section class="carte"><p>1. Touche « Copier pour Claude », puis colle le texte dans la conversation : Claude remplit le cahier de textes de chaque classe dans Pronote.</p><p>2. Quand c\'est fait, touche « C\'est reporté ».</p>' +
      '<div class="actions"><button class="b ok" id="btnCopierEnvoi">📋 Copier pour Claude</button>' + (navigator.share ? '<button class="b" id="btnPartager">📤 Partager</button>' : "") + '</div>' +
      '<textarea id="texteEnvoi" readonly style="display:none;margin-top:8px"></textarea></section><div class="liste">';
    cles.forEach(function (k) {
      var p = k.split("|"), v = E.creneaux[k], s = D.seanceParId[v.seance];
      h += '<div class="lc"><span class="h">' + esc(dateCourte(dateDe(p[1]))) + "</span>" + badgeClasse(D.parId[p[0]]) + '<span class="t">' + (v.issue === "afinir" ? "◐ " : "✓ ") + esc(s.titre || s.theme) + "</span></div>";
    });
    h += '</div><button class="b ok gros" id="btnReporte">✓ C\'est reporté dans Pronote</button>';
    return h;
  }

  /* ---------- rendu et routage ---------- */
  function rendre() {
    var r = location.hash.replace(/^#\/?/, "").split("/");
    var page = $("#page"), h;
    document.querySelectorAll("#onglets a").forEach(function (a) { a.classList.remove("actif"); });
    if (!D || !E) { h = pageAccueilVide(); $("#onglets").style.display = "none"; }
    else {
      $("#onglets").style.display = "";
      var o = r[0] || "jour";
      if (o === "classe" || o === "seance") o = "classes";
      var a = document.querySelector('#onglets a[data-o="' + o + '"]'); if (a) a.classList.add("actif");
      if (r[0] === "semaine") h = pageSemaine(r[1] != null ? parseInt(r[1], 10) : null);
      else if (r[0] === "classes") h = pageClasses();
      else if (r[0] === "classe") h = pageClasse(decodeURIComponent(r[1] || ""));
      else if (r[0] === "seance") h = pageSeance(decodeURIComponent(r[1] || ""));
      else if (r[0] === "reglages") h = pageReglages();
      else if (r[0] === "pronote") h = pagePronote();
      else if (r[0] === "manquants") h = pageManquants();
      else h = pageJour();
    }
    page.innerHTML = h;
    if (D && E) preparerLiensDocs();
  }

  function lireFichier(input, suite) {
    var f = input.files && input.files[0]; if (!f) return;
    var lr = new FileReader();
    lr.onload = function () {
      try { suite(JSON.parse(lr.result)); } catch (e) { toast("Fichier illisible : " + e.message); }
      input.value = "";
    };
    lr.readAsText(f);
  }

  function importerDonnees(obj, auto) {
    if (!obj || !obj.classes || !obj.semaines) { toast("Ce n'est pas un fichier de données de l'agenda."); return; }
    var brut = JSON.stringify(obj);
    D = obj; preparer();
    if (!E) E = etatNeuf(D);
    try { localStorage.setItem(CLE_DONNEES, brut); } catch (e) { toast("Stockage plein : " + e.message); return; }
    sauver(); if (!auto) { toast("Données importées ✓"); location.hash = "#/"; } rendre();
  }

  document.addEventListener("change", function (ev) {
    var t = ev.target;
    if (t.id === "fDonnees") lireFichier(t, importerDonnees);
    if (t.id === "fSauvegarde") lireFichier(t, function (o) {
      if (!o || !o.etat) { toast("Ce n'est pas une sauvegarde de l'agenda."); return; }
      E = o.etat; if (o.donnees) { D = o.donnees; preparer(); localStorage.setItem(CLE_DONNEES, JSON.stringify(o.donnees)); }
      sauver(); toast("Sauvegarde restaurée ✓"); rendre();
    });
  });
  document.addEventListener("input", function (ev) {
    var t = ev.target;
    if (t.id === "note") { var id = t.getAttribute("data-id"); if (t.value.trim()) E.notes[id] = t.value; else delete E.notes[id]; localStorage.setItem(CLE_ETAT, JSON.stringify(E)); }
  });
  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("button"); if (!t) return;
    if (t.dataset.val) valider(t.dataset.cle, t.dataset.val);
    else if (t.dataset.case) {
      var id = t.dataset.case, st = E.seances[id];
      statutSeance(id, st ? "" : "fait"); toast(st ? "Séance remise à faire" : "Séance cochée : faite ✓"); rendre();
    } else if (t.dataset.statut != null && t.dataset.id) {
      statutSeance(t.dataset.id, t.dataset.statut);
      toast(t.dataset.statut === "fait" ? "Séance cochée : faite ✓" : t.dataset.statut === "saute" ? "Séance sautée : la suite avance d'un cours" : "Séance remise à faire");
      rendre();
    } else if (t.dataset.defaire) { annulerValidation(t.dataset.defaire); toast("Coche annulée"); }
    else if (t.dataset.copiercdt) copier(texteCDT(D.seanceParId[t.dataset.copiercdt]));
    else if (t.id === "btnCopierEnvoi") copier(texteEnvoi(aReporter()));
    else if (t.id === "btnPartager") navigator.share({ title: "Cahier de textes Pronote", text: texteEnvoi(aReporter()) }).catch(function () { });
    else if (t.id === "btnReporte") { aReporter().forEach(function (k) { E.envoyes[k] = new Date().toISOString(); }); sauver(); toast("Noté : reporté dans Pronote ✓"); location.hash = "#/"; }
    else if (t.id === "btnSync" || t.id === "btnSyncMaj") {
      var champ = $("#mdpSync"), m = champ ? champ.value.trim() : null;
      if (champ && !m) { toast("Tape le mot de passe"); return; }
      t.disabled = true; t.textContent = "Un instant…";
      synchroniser(m, false).then(function (ok) { t.disabled = false; if (ok || t.id === "btnSyncMaj") { toast(ok ? "Agenda à jour ✓" : "Déjà à jour ✓"); rendre(); } else rendre(); });
    }
    else if (t.id === "aAjout") {
      var d = $("#aDate").value, h0 = $("#aDebut").value, h1 = $("#aFin").value;
      if (!d || !h0 || !h1) { toast("Date et horaires nécessaires"); return; }
      E.ajouts.push({ classe: t.dataset.classe, date: d, debut: h0, fin: h1, salle: $("#aSalle").value.trim() });
      sauver(); toast("Cours ajouté ✓"); rendre();
    } else if (t.id === "export") {
      var blob = new Blob([JSON.stringify({ type: "sauvegarde-agenda-pse", le: new Date().toISOString(), etat: E, donnees: D && JSON.parse(localStorage.getItem(CLE_DONNEES)) })], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "sauvegarde_agenda_pse_" + ymd(new Date()) + ".json";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    } else if (t.id === "raz") {
      if (t.dataset.sur) { E = etatNeuf(D); sauver(); toast("Suivi effacé"); rendre(); }
      else { t.dataset.sur = "1"; t.textContent = "Touchez encore pour confirmer"; }
    }
  });

  window.addEventListener("hashchange", function () { rendre(); window.scrollTo(0, 0); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && /^#?\/?$/.test(location.hash)) rendre(); });
  setInterval(function () { if (/^#?\/?$/.test(location.hash) && !document.querySelector("textarea:focus")) rendre(); }, 60000);

  charger();
  rendre();
  synchroniser(null, true);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) synchroniser(null, true); });
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
})();
