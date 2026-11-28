/* ============================================================
   EXERCICES AJUSTÉS POUR ÉQUILIBRER LES COMPÉTENCES
   ============================================================
   Chaque thématique doit faire travailler C1 à C5 (C6 est travaillée partout).
   Ce fichier remplace l'exercice de certaines idées par un exercice qui
   travaille une autre compétence. L'ancien exercice reste dans le fichier
   de la leçon : pour le retrouver, supprimez simplement la ligne ci-dessous.

   Une ligne = "leçon|numéro de l'idée (on compte à partir de 0)" : le nouvel exercice.
   La compétence de chaque exercice se règle dans js/comp_exos.js.
   ============================================================ */
(function () {
  var NEUFS = {
    /* ---------- Thématique A : santé ---------- */
    "cap/A1|3": { type: "choix", question: "Expliquer pourquoi Naïma peut se faire soigner, même si elle gagne peu.",
      choix: ["Car la Sécurité sociale paie une partie des soins avec les cotisations de tous", "Car les dentistes travaillent gratuitement", "Car seules les personnes riches cotisent"], bon: 0,
      retour: "C'est la solidarité : chacun cotise selon ses revenus, et chacun est soigné selon ses besoins." },
    "cap/A2|3": { type: "trier", question: "Analyser la situation de Kevin : cause ou conséquence du manque de sommeil ?", cases: ["Cause", "Conséquence"],
      cartes: [["Il regarde des vidéos jusqu'à 2 h du matin", 0], ["Son réveil sonne à 5 h", 0], ["Il bâille en atelier", 1], ["Il n'écoute pas les consignes", 1], ["Il manque de se couper", 1]],
      retour: "Les causes viennent avant : Kevin se couche tard et se lève tôt. Les conséquences viennent après : il est fatigué et en danger à l'atelier." },
    "cap/A2|4": { type: "choix", question: "Kevin dit : « Je m'endors mieux avec mon téléphone. » Choisir le meilleur argument pour lui répondre.",
      choix: ["La lumière de l'écran fait croire au cerveau qu'il fait jour : tu t'endors plus tard", "Le téléphone, c'est nul", "Tout le monde dit qu'il faut l'éteindre"], bon: 0,
      retour: "Un bon argument donne une vraie raison. Ici, la raison est dans le cours : la lumière des écrans retarde l'endormissement." },
    "cap/A3|0": { type: "choix", question: "Samir est essoufflé en montant l'escalier du lycée. Identifier le problème de Samir.",
      choix: ["Il ne bouge presque plus : il reste assis des heures", "L'escalier du lycée est trop haut", "Il a un scooter neuf"], bon: 0,
      retour: "Pour analyser une situation, je commence par dire le problème. Ici, Samir est devenu sédentaire : il ne bouge plus assez." },
    "cap/A5|1": { type: "choix", question: "Yanis dit : « La première fois, on ne peut pas tomber enceinte. » Choisir le meilleur argument pour lui répondre.",
      choix: ["C'est faux : la fécondation peut arriver dès le premier rapport sexuel", "C'est vrai, tout le monde le sait", "On verra bien, ce n'est pas grave"], bon: 0,
      retour: "Un bon argument s'appuie sur un fait. Sans contraception, une grossesse est possible dès la première fois." },
    "cap/A6|3": { type: "choix", question: "Amir pense que la pilule de sa copine suffit à le protéger. Choisir l'argument juste.",
      choix: ["La pilule évite une grossesse, mais seul le préservatif protège des IST", "La pilule protège de tout", "Quand on se sent bien, il n'y a aucun risque"], bon: 0,
      retour: "La pilule est une contraception : elle ne protège pas des infections. Contre les IST, il faut le préservatif." },
    "cap/A7|3": { type: "trier", question: "Analyser la matinée de Nasser : cause ou conséquence de son malaise ?", cases: ["Cause", "Conséquence"],
      cartes: [["Il part sans manger", 0], ["À 10 h, il prend une boisson énergisante et des chips", 0], ["Il a la tête qui tourne", 1], ["Il a les jambes molles", 1], ["Son tuteur le fait descendre du toit", 1]],
      retour: "Nasser a mal mangé : c'est la cause. Sur le toit, son corps manque d'énergie : c'est la conséquence, et elle est dangereuse." },
    "cap/A7|4": { type: "choix", question: "Sur le toit, en plein soleil, Nasser veut une boisson énergisante. Choisir le meilleur argument pour boire de l'eau.",
      choix: ["Au soleil, le corps perd beaucoup d'eau en transpirant : il faut la remplacer", "L'eau, c'est ce que boivent les anciens", "La bouteille d'eau est plus jolie"], bon: 0,
      retour: "Le bon argument explique le lien avec le corps : en transpirant, on perd de l'eau, et seule l'eau la remplace bien." },

    /* ---------- Thématique B : environnement ---------- */
    "cap/B1|0": { type: "choix", question: "Choisir le meilleur argument pour économiser l'eau douce.",
      choix: ["L'eau douce est rare : presque toute l'eau de la Terre est salée", "La mer est juste à côté, il y a toujours de l'eau", "L'eau du robinet ne s'arrête jamais de couler"], bon: 0,
      retour: "On ne peut pas boire l'eau de mer. L'eau douce est rare : c'est une vraie raison de ne pas la gaspiller." },
    "cap/B1|2": { type: "trier", question: "Analyser la pénurie d'eau : cause ou conséquence ?", cases: ["Cause", "Conséquence"],
      cartes: [["Il pleut peu pendant la saison des pluies", 0], ["Le nombre d'habitants augmente vite", 0], ["Un tuyau reste ouvert tout l'après-midi", 0], ["Des coupures sont organisées : les tours d'eau", 1], ["Anfane ne peut pas se laver en rentrant", 1]],
      retour: "Peu de pluie, plus d'habitants et du gaspillage : ce sont les causes. Les coupures et la gêne à la maison sont les conséquences." },
    "cap/B3|0": { type: "choix", question: "Chez Rama, la facture d'électricité a doublé. Identifier le problème.",
      choix: ["Des appareils restent allumés ou branchés sans servir", "L'électricité n'arrive plus à Bandrélé", "La famille de Rama n'a pas de climatiseur"], bon: 0,
      retour: "Le climatiseur tourne fenêtres ouvertes, la télévision reste allumée, les chargeurs restent branchés : l'énergie est gaspillée." },
    "cap/B4|2": { type: "choix", question: "Djamal dit : « De toute façon, mes oreilles vont se reposer. » Choisir le meilleur argument pour lui répondre.",
      choix: ["Les cellules de l'oreille détruites par le bruit ne repoussent jamais", "Le bruit, c'est désagréable", "Les protections sont à la mode"], bon: 0,
      retour: "Le bon argument s'appuie sur le corps : une cellule de l'oreille détruite est perdue pour toujours." },

    /* ---------- Thématique C : travail ---------- */
    "cap/C1|0": { type: "choix", question: "Le patron dit à Soula : « Signe là, c'est ton contrat. » Choisir le meilleur argument pour lire avant de signer.",
      choix: ["Le contrat m'engage : je dois savoir ce que je dois faire et ce que je vais gagner", "Je n'ai pas le temps aujourd'hui", "Mon cousin ne signe jamais rien"], bon: 0,
      retour: "Un contrat engage deux personnes. Soula a le droit de le lire et de poser des questions avant de signer." },
    "cap/C2|4": { type: "choix", question: "Kassim voit un câble électrique abîmé. Un collègue lui dit : « Laisse, ce n'est pas ton problème. » Choisir le meilleur argument de Kassim.",
      choix: ["Je dois signaler un danger : cela protège tout le monde sur le chantier", "J'ai envie de discuter avec le chef", "Je m'ennuie un peu aujourd'hui"], bon: 0,
      retour: "Signaler un danger fait partie des obligations du salarié. C'est aussi ce qui évite un accident à un collègue." },
    "cap/C6|1": { type: "choix", question: "Expliquer pourquoi Nadjima peut parler de sa machine au médecin du travail.",
      choix: ["Car son rôle est de protéger la santé des salariés au travail", "Car il décide du salaire des stagiaires", "Car il répare les machines de l'atelier"], bon: 0,
      retour: "Le médecin du travail suit la santé des salariés et conseille pour éviter les risques. Nadjima peut lui parler." },
    "cap/C6|3": { type: "choix", question: "Nadjima a peur de passer pour une peureuse. Choisir le meilleur argument pour oser parler de la meuleuse.",
      choix: ["Une machine sans protection peut blesser gravement : signaler le danger protège tout le monde", "Les autres se moqueront moins d'elle", "Son tuteur aime bien discuter"], bon: 0,
      retour: "Le bon argument parle du risque réel. Une meuleuse sans carter est dangereuse pour Nadjima et pour les autres." },
    "cap/C7|0": { type: "choix", question: "Hachim dit : « Je ne suis pas malade, je n'y vais pas. » Choisir le meilleur argument pour lui répondre.",
      choix: ["La visite est obligatoire et sert à repérer un problème avant qu'il devienne grave", "Tu auras une matinée tranquille", "Le médecin est sympathique"], bon: 0,
      retour: "Le suivi médical sert à la prévention, pas à soigner. Il est obligatoire, gratuit, et il a lieu sur le temps de travail." },
    "cap/C7|4": { type: "choix", question: "Expliquer pourquoi Hachim doit avoir son vaccin contre le tétanos à jour.",
      choix: ["Car sur un chantier, une plaie salie par la terre ou la rouille peut transmettre le tétanos", "Car le vaccin rend plus fort pour porter des charges", "Car le vaccin remplace les gants de protection"], bon: 0,
      retour: "Le tétanos entre par une plaie souillée. Le vaccin protège Hachim, mais il ne remplace pas les gants." },

    /* ---------- Thématique D : consommation ---------- */
    "cap/D1|0": { type: "choix", question: "Le cousin de Mourad dit : « L'assurance, c'est de l'argent jeté. » Choisir le meilleur argument pour lui répondre.",
      choix: ["Sans assurance, je paie seul tous les dégâts, et ils peuvent coûter très cher", "L'assurance offre des cadeaux", "Tout le monde en a une"], bon: 0,
      retour: "L'assurance met en commun l'argent de tous pour payer le sinistre de chacun. Sans elle, Mourad paie tout, seul." },
    "cap/D2|3": { type: "choix", question: "Expliquer pourquoi Fayad a intérêt à épargner quand il le peut.",
      choix: ["Pour pouvoir payer un imprévu, comme une panne de scooter", "Pour dépenser plus le week-end", "Parce que la banque l'oblige"], bon: 0,
      retour: "L'épargne sert à faire face à un imprévu ou à préparer un projet, comme le permis." }
  };
  var L = window.LECONS || {};
  Object.keys(NEUFS).forEach(function (k) {
    var p = k.split("|"), l = L[p[0]];
    if (l && l.idees[+p[1]]) l.idees[+p[1]].exercice = NEUFS[k];
  });
})();
