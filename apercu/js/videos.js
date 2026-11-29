/* ============================================================
   LES VIDÉOS ANIMÉES (dessins vectoriels, sous-titres, pas de fichier vidéo)
   ============================================================
   Une vidéo = une suite de scènes. Une scène = un dessin (html) et des phrases.
   Chaque phrase : ["le sous-titre", durée en secondes].
   Dans le sous-titre, un mot entre *étoiles* s'affiche en jaune.

   Dans le dessin :
     data-a="2"   l'élément apparaît à la phrase n° 2 (on compte à partir de 0)
     data-z="4"   l'élément disparaît à la phrase n° 4
     data-f="1,2" l'élément est entouré (mis en avant) pendant ces phrases
     {maki:salut:120}  dessine Maki (salut, bravo, pense, calme) à la taille voulue

   Le sujet montré est le dossier élève du module A1 (Amira, le système de santé).
   On ne montre que les consignes, jamais les réponses.
   Les consignes sont présentées dans l'ordre actuel des dossiers : numéro, case de compétence, verbe.
   ============================================================ */
(function () {
  function q(num, comp, verbe, suite, f) { // une ligne de consigne, comme sur le sujet
    return '<p class="v-q"><span class="v-num" data-f="' + (f[0] || "") + '">' + num + '</span><span class="v-comp" data-f="' + (f[1] || "") + '">' + comp + '</span><span class="v-txt"><b class="v-verbe" data-f="' + (f[2] || "") + '">' + verbe + "</b> " + suite + "</span></p>";
  }
  function badge(n, nom, a) { return '<div class="v-badge" data-a="' + a + '"><b>C' + n + "</b><span>" + nom + "</span></div>"; }

  window.VIDEOS = {
    competences: {
      titre: "C'est quoi, une compétence ?",
      duree: "2 min",
      audio: "audio/video_competences.mp3", // la voix off : une seule piste, les durées des phrases sont réglées dessus
      scenes: [
        { /* 1. Bonjour */
          html: '<div class="v-centre"><div class="v-maki v-pop" data-a="0">{maki:salut:170}</div><p class="v-gros" data-a="1">En PSE, on parle de</p><p class="v-pill jaune v-geant" data-a="1">COMPÉTENCES</p><p class="v-question" data-a="2">?</p></div>',
          phrases: [["Salut ! C'est *Maki*.", 1.95], ["En PSE, on parle de *compétences*.", 3.07], ["Mais c'est quoi, une compétence ?", 2.82]]
        },
        { /* 2. Savoir faire */
          html: '<div class="v-centre"><div class="v-duo"><div class="v-carte" data-a="0"><svg viewBox="0 0 64 64"><path d="M8 14h20a6 6 0 0 1 6 6v32a6 6 0 0 0-6-6H8z" fill="#7fd1c7"/><path d="M56 14H36a6 6 0 0 0-6 6v32a6 6 0 0 1 6-6h20z" fill="#bfeee8"/></svg><b>Je sais</b><span>ma leçon</span></div>' +
            '<div class="v-carte fort" data-a="1" data-f="2"><svg viewBox="0 0 64 64"><path d="M40 8a14 14 0 0 0-13 19L8 46l10 10 19-19A14 14 0 0 0 56 24l-9 9-8-8 9-9a14 14 0 0 0-8-8z" fill="#ffd166"/></svg><b>Je sais faire</b><span>je m\'en sers</span></div></div>' +
            '<p class="v-pill vert" data-a="2">COMPÉTENCE = SAVOIR FAIRE</p>' +
            '<div class="v-metiers" data-a="3"><span>Poser une plaque</span><span>Réparer un moteur</span><span>Préparer un plat</span></div></div>',
          phrases: [["Savoir sa leçon, c'est bien.", 2.4], ["Savoir *s'en servir*, c'est mieux.", 2.53], ["Une compétence, c'est *savoir faire*.", 2.76], ["Comme dans ton *métier*.", 2.36]]
        },
        { /* 3. Les six */
          html: '<div class="v-centre haut"><p class="v-pill jaune" data-a="0">6 COMPÉTENCES EN PSE</p><div class="v-six">' +
            badge(1, "Traiter l'information", 1) + badge(2, "Appliquer une méthode d'analyse", 2) + badge(3, "Mettre en relation et expliquer", 3) +
            badge(4, "Proposer une solution", 4) + badge(5, "Argumenter un choix", 5) + badge(6, "Communiquer clairement", 6) + "</div></div>",
          phrases: [["En PSE, il y a *6 compétences*.", 2.97], ["*C1* : je trouve les informations.", 2.62], ["*C2* : j'analyse avec une méthode.", 2.77], ["*C3* : j'explique.", 2.12], ["*C4* : je propose une solution.", 2.89], ["*C5* : je donne mes raisons.", 2.42], ["*C6* : j'écris clairement. Toujours.", 3.18]]
        },
        { /* 4. Le sujet */
          html: '<div class="v-feuille-zone"><div class="v-feuille" data-a="0" data-f="1,2"><p class="v-f-tete">MODULE A1 – LE SYSTÈME DE SANTÉ</p><p class="v-f-partie">PREMIÈRE PARTIE – Situation 1</p>' +
            '<div class="v-f-situ"><b>À vos marques, prêt ? Amira rentre en CAP…</b><i></i><i></i><i class="court"></i></div>' +
            q("1.1", "C2", "Identifier", "les éléments de la situation avec la méthode QQOQCP.", ["", "", ""]) +
            '<div class="v-f-tab"><i></i><i></i><i></i></div></div>' +
            '<div class="v-trois" data-a="2"><span class="n">le numéro</span><span class="c">la compétence</span><span class="v">le verbe</span></div></div>',
          phrases: [["Voici un *sujet* de ton professeur.", 2.76], ["Regarde bien une *question*.", 2.27], ["Elle a toujours *trois repères*.", 2.65]]
        },
        { /* 5. La case compétence */
          html: '<div class="v-centre"><div class="v-ligne" data-a="0">' + q("1.1", "C2", "Identifier", "les éléments de la situation…", ["", "0,1,2", ""]) + "</div>" +
            '<p class="v-fleche c" data-a="1">▲</p><p class="v-pill jaune" data-a="1">LA COMPÉTENCE TRAVAILLÉE</p>' +
            '<div class="v-badge seul" data-a="2"><b>C2</b><span>Appliquer une méthode d\'analyse</span></div>' +
            '<p class="v-note" data-a="3">Je sais ce que le professeur attend de moi.</p></div>',
          phrases: [["Juste après le numéro : une *case*.", 2.8], ["C'est la *compétence* travaillée.", 2.41], ["Ici, *C2* : j'applique une méthode.", 2.73], ["Je sais ce que le professeur *attend*.", 3.13]]
        },
        { /* 6. Le verbe */
          html: '<div class="v-centre"><div class="v-ligne" data-a="0">' + q("1.1", "C2", "Identifier", "les éléments de la situation…", ["", "", "0,1,2,3"]) + "</div>" +
            '<p class="v-fleche v" data-a="1">▲</p><p class="v-pill rose" data-a="1">LE VERBE, EN GRAS</p>' +
            '<div class="v-verbes" data-a="2"><span>Citer</span><span>Repérer</span><span class="on">Identifier</span><span>Expliquer</span><span>Proposer</span><span>Justifier</span></div>' +
            '<p class="v-note" data-a="2">Toujours à l\'infinitif : il finit par -er, -ir ou -re.</p>' +
            '<p class="v-pill vert" data-a="3">LE VERBE ME DIT QUOI FAIRE</p></div>',
          phrases: [["Ensuite, le *premier mot*.", 2.21], ["C'est un *verbe*. Il est en gras.", 2.42], ["Il est toujours à l'*infinitif*.", 2.54], ["Le verbe me dit *quoi faire*.", 2.66]]
        },
        { /* 7. Les numéros */
          html: '<div class="v-centre haut"><div class="v-parties"><div data-a="1"><b>1</b><span>PREMIÈRE PARTIE</span><em>1.1</em><em>1.2</em><em>1.3</em></div><div data-a="1" data-f="4"><b>2</b><span>DEUXIÈME PARTIE</span><em>2.1</em><em>2.2</em><em>2.3</em><em class="on">2.4</em></div><div data-a="1"><b>3</b><span>TROISIÈME PARTIE</span><em>3.1</em><em>3.2</em><em>3.3</em></div></div>' +
            '<div class="v-numero" data-a="2"><span class="g" data-f="2,4">2</span><span class="pt">.</span><span class="d" data-f="3,4">4</span></div>' +
            '<div class="v-legende"><span class="g" data-a="2">la partie</span><span class="d" data-a="3">la question</span></div>' +
            '<p class="v-pill vert" data-a="5">JE N\'OUBLIE AUCUNE QUESTION</p></div>',
          phrases: [["Et les numéros ? *1.1*, *2.4*…", 3.15], ["Le sujet est en plusieurs *parties*.", 2.61], ["Le premier chiffre, c'est la *partie*.", 2.68], ["Le deuxième, c'est la *question*.", 2.42], ["*2.4* : partie 2, question 4.", 3.34], ["Comme ça, je n'oublie *aucune question*.", 3.1]]
        },
        { /* 8. Un exemple complet */
          html: '<div class="v-centre"><p class="v-pill jaune" data-a="0">À TOI !</p><div class="v-ligne grand" data-a="0">' + q("1.4", "C3", "Indiquer", "si cela dépend du mode de vie, de l'environnement ou de la personne.", ["1", "2", "3"]) + "</div>" +
            '<div class="v-lecture"><p data-a="1"><b class="n">1.4</b> partie 1, question 4</p><p data-a="2"><b class="c">C3</b> je mets en relation</p><p data-a="3"><b class="v">Indiquer</b> je donne la réponse, en bref</p></div>' +
            '<p class="v-amorce" data-a="3">Fumer la chicha : cela dépend <b>de …</b></p></div>',
          phrases: [["À toi ! Regarde cette question.", 2.44], ["*1.4* : partie 1, question 4.", 3.09], ["*C3* : je mets en relation.", 2.57], ["*Indiquer* : je donne la réponse, en bref.", 3.43]]
        },
        { /* 9. Je retiens */
          html: '<div class="v-centre"><p class="v-pill jaune" data-a="0">JE RETIENS 3 GESTES</p><ol class="v-gestes"><li data-a="1"><b class="n">1</b><span>Je lis le <em>numéro</em></span></li><li data-a="2"><b class="c">2</b><span>Je regarde la <em>compétence</em></span></li><li data-a="3"><b class="v">3</b><span>Je repère le <em>verbe</em></span></li></ol>' +
            '<p class="v-note fort" data-a="4">Et toujours : des phrases complètes.</p><div class="v-maki petit v-pop" data-a="5">{maki:bravo:130}</div></div>',
          phrases: [["Je retiens *trois gestes*.", 2.25], ["Un : je lis le *numéro*.", 1.97], ["Deux : je regarde la *compétence*.", 2.59], ["Trois : je repère le *verbe*.", 2.25], ["Et toujours : des *phrases complètes*.", 2.59], ["À toi de débloquer tes *6 compétences* !", 3.38]]
        }
      ]
    }
  };
})();
