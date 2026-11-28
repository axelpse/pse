/* ============================================================
   MES OUTILS : les méthodes de la PSE et les verbes de consigne
   ============================================================
   Ce fichier se modifie comme les autres : on change le texte entre guillemets.

   VERBES : chaque verbe de consigne, toujours à l'infinitif, avec
     p      : son palier de difficulté, de 1 (le plus simple) à 6 (voir PALIERS)
     faire  : ce que l'élève doit faire quand il lit ce verbe
     debut  : une façon de commencer sa réponse
     ex     : un exemple de consigne
   Les verbes et leurs paliers suivent la fiche élève de l'académie d'Aix-Marseille
   (« Enseigner et évaluer par compétences en PSE », mars 2022). Un verbe n'appartient
   pas à une seule compétence : le même verbe peut servir plusieurs compétences.

   OUTILS : chaque méthode, avec
     lettres  : les cases de l'outil [lettre, mot, question à se poser]
     exemple  : une situation, puis l'outil rempli [case, réponse]
     question : un petit exercice pour vérifier que l'on a compris
   ============================================================ */
window.OUTILS = {
  titre: "Mes outils",
  intro: "Voici les outils de la PSE. Ils t'aident à analyser une situation, étape par étape. Choisis un outil pour voir comment il marche.",
  sousTitre: "Les méthodes pour analyser une situation, et les verbes de consigne",

  /* L'objectif de chaque compétence, rappelé dans la fenêtre d'un verbe */
  buts: {
    1: "Trouver la bonne information dans un document, sans rien inventer.",
    2: "Comprendre une situation en la découpant avec une méthode.",
    3: "Relier deux idées et montrer le lien entre elles.",
    4: "Trouver une solution qui répond vraiment au problème.",
    5: "Défendre un choix avec de bonnes raisons.",
    6: "Me faire comprendre, à l'écrit ou à l'oral, avec les mots du cours."
  },

  paliers: [
    [1, "Reconnaître", "Je retrouve une information et je la donne."],
    [2, "Comprendre", "Je dis ce que cela veut dire."],
    [3, "Appliquer", "J'utilise ce que je sais pour ranger, montrer ou présenter."],
    [4, "Analyser", "Je découpe, je compare et je relie les idées."],
    [5, "Évaluer", "Je fais un choix et je le défends."],
    [6, "Proposer", "Je trouve moi-même des solutions."]
  ],

  verbes: {
    /* ----- Palier 1 : reconnaître ----- */
    "Identifier": { p: 1, faire: "Je reconnais ce que l'on me demande et je le désigne par son nom.", debut: "Il s'agit de …", ex: "Identifier le danger sur la photo." },
    "Repérer": { p: 1, faire: "Je cherche l'information dans le document. Je la souligne, je l'entoure ou je la note.", debut: "Je repère dans le document : …", ex: "Repérer l'âge de la victime dans le texte." },
    "Relever": { p: 1, faire: "Je recopie une information du document, comme elle est écrite. Je n'invente rien.", debut: "Dans le document, je lis : « … »", ex: "Relever deux risques dans le document." },
    "Citer": { p: 1, faire: "Je donne des exemples, sans expliquer. Je regarde bien le nombre demandé.", debut: "Premier exemple : … Deuxième exemple : …", ex: "Citer deux équipements de protection." },
    "Énoncer": { p: 1, faire: "Je dis ou j'écris ce que j'ai appris, avec les mots du cours.", debut: "La règle est : …", ex: "Énoncer les quatre actions du sauveteur." },
    "Indiquer": { p: 1, faire: "Je donne l'information demandée en quelques mots, sans détailler.", debut: "La réponse est : …", ex: "Indiquer le numéro à appeler en cas d'urgence." },
    "Lister": { p: 1, faire: "J'écris tous les éléments demandés, les uns sous les autres.", debut: "Un tiret par élément.", ex: "Lister les dépenses de Naïma ce mois-ci." },

    /* ----- Palier 2 : comprendre ----- */
    "Décoder": { p: 2, faire: "Je donne le sens d'un texte, d'une image, d'un sigle ou d'un pictogramme.", debut: "Cela veut dire que …", ex: "Décoder le pictogramme sur le bidon." },
    "Décrire": { p: 2, faire: "Je dis avec précision ce que je vois, dans l'ordre, sans donner mon avis.", debut: "Sur l'image, je vois …", ex: "Décrire la situation de travail de Yanis." },

    /* ----- Palier 3 : appliquer ----- */
    "Hiérarchiser": { p: 3, faire: "Je classe du plus important au moins important.", debut: "Le plus important est … Ensuite …", ex: "Hiérarchiser les mesures de prévention." },
    "Mettre en évidence": { p: 3, faire: "Je fais ressortir ce qui est important, pour que l'on le voie bien.", debut: "Ce qui ressort, c'est …", ex: "Mettre en évidence le lien entre le bruit et la fatigue." },
    "Démontrer": { p: 3, faire: "Je montre qu'une idée est juste, étape par étape, avec des preuves.", debut: "D'abord … Donc …", ex: "Démontrer que le casque protège Anli." },
    "Présenter": { p: 3, faire: "Je montre mon travail de façon claire et rangée, pour que l'on me comprenne vite.", debut: "Je commence par le titre, puis je vais dans l'ordre.", ex: "Présenter la réponse dans un tableau." },
    "Rédiger": { p: 3, faire: "J'écris des phrases complètes : une majuscule, un verbe, un point.", debut: "Je fais des phrases courtes, avec les mots du cours.", ex: "Rédiger un message pour prévenir son employeur." },

    /* ----- Palier 4 : analyser ----- */
    "Comparer": { p: 4, faire: "Je dis ce qui est pareil et ce qui est différent entre deux choses.", debut: "Les deux … Mais …", ex: "Comparer les deux contrats de téléphone." },
    "Différencier": { p: 4, faire: "Je mets deux choses côte à côte et je dis ce qui les sépare.", debut: "La différence, c'est que …", ex: "Différencier un accident du travail et une maladie professionnelle." },
    "Distinguer": { p: 4, faire: "Je montre que deux choses ne sont pas les mêmes, et je dis pourquoi.", debut: "D'un côté … De l'autre …", ex: "Distinguer le danger et le dommage." },
    "Caractériser": { p: 4, faire: "Je donne les signes qui permettent de reconnaître quelque chose.", debut: "On le reconnaît à …", ex: "Caractériser un risque majeur." },
    "Expliquer": { p: 4, faire: "Je fais comprendre pourquoi ou comment. J'utilise « car », « parce que » ou « donc ».", debut: "… car …", ex: "Expliquer pourquoi le casque est obligatoire." },
    "Mettre en relation": { p: 4, faire: "Je relie deux informations et je dis ce qui les lie.", debut: "D'un côté … De l'autre … Donc …", ex: "Mettre en relation le bruit de l'atelier et la fatigue de Samir." },
    "Analyser": { p: 4, faire: "Je découpe la situation en morceaux, puis je les relie. J'utilise un outil : QQOQCP, ITAMaMi ou un schéma.", debut: "Je choisis mon outil, puis je remplis chaque case.", ex: "Analyser la situation de travail de Kassim." },
    "Justifier": { p: 4, faire: "Je prouve que ma réponse est juste, avec une raison ou une information du document.", debut: "… parce que le document dit que …", ex: "Justifier la réponse à l'aide du document." },

    /* ----- Palier 5 : évaluer ----- */
    "Choisir": { p: 5, faire: "Je prends une seule réponse, en regardant bien les critères donnés.", debut: "Je choisis … car …", ex: "Choisir le téléphone le plus adapté au budget d'Inaya." },
    "Argumenter": { p: 5, faire: "Je défends mon choix avec plusieurs raisons.", debut: "D'abord … Ensuite … Enfin …", ex: "Argumenter en faveur du port du casque." },

    /* ----- Palier 6 : proposer ----- */
    "Proposer": { p: 6, faire: "Je cherche plusieurs solutions possibles, puis je donne celle qui répond au problème.", debut: "Pour régler ce problème, il faut …", ex: "Proposer une solution pour protéger Kassim." },
    "Suggérer": { p: 6, faire: "Je donne une idée de solution, adaptée à la personne et à sa situation.", debut: "On pourrait …", ex: "Suggérer une mesure pour mieux dormir." }
  },

  /* La situation qui sert d'exemple pour tous les outils */
  situation: "Lundi matin, dans l'atelier du lycée, Kassim découpe une planche à la scie circulaire. L'atelier est bruyant. Kassim ne porte pas ses lunettes de protection. Un éclat de bois saute et le blesse à l'œil.",

  liste: [
    {
      id: "qqoqcp", nom: "Le QQOQCP", sigle: "Q", court: "Six questions pour décrire une situation",
      sert: "Le QQOQCP sert à décrire une situation sans rien oublier. Je me pose six questions, toujours les mêmes.",
      quand: "Je l'utilise au début, quand on me demande d'analyser une situation ou d'identifier un problème.",
      lettres: [
        ["Q", "Qui ?", "Qui est concerné ?"],
        ["Q", "Quoi ?", "Que se passe-t-il ? Quel est le problème ?"],
        ["O", "Où ?", "Dans quel lieu ?"],
        ["Q", "Quand ?", "À quel moment ?"],
        ["C", "Comment ?", "De quelle façon cela se passe-t-il ?"],
        ["P", "Pourquoi ?", "Pour quelle raison ? Quelle est la cause ?"]
      ],
      exemple: [
        ["Qui ?", "Kassim, un élève."],
        ["Quoi ?", "Il est blessé à l'œil par un éclat de bois."],
        ["Où ?", "Dans l'atelier du lycée."],
        ["Quand ?", "Lundi matin."],
        ["Comment ?", "En découpant une planche à la scie circulaire."],
        ["Pourquoi ?", "Il ne porte pas ses lunettes de protection."]
      ],
      astuce: "Je réponds à chaque question avec les mots de la situation. Si une réponse n'est pas dans le texte, je ne l'invente pas.",
      question: { type: "choix", question: "Dans le QQOQCP, quelle question me fait chercher le lieu ?", choix: ["Où ?", "Quand ?", "Qui ?"], bon: 0, retour: "« Où ? » me fait chercher le lieu. « Quand ? » me fait chercher le moment." }
    },
    {
      id: "pad", nom: "Le schéma du PAD", sigle: "PAD", court: "Comprendre comment un accident arrive",
      sert: "PAD veut dire « processus d'apparition d'un dommage ». Ce schéma montre, étape par étape, comment une personne se blesse.",
      quand: "Je l'utilise pour analyser un accident ou un risque, au travail ou à la maison.",
      lettres: [
        ["1", "Le danger", "Qu'est-ce qui peut faire du mal ?"],
        ["2", "L'opérateur", "Quelle personne est exposée au danger ?"],
        ["3", "La situation dangereuse", "Que fait la personne près du danger ?"],
        ["4", "L'événement dangereux", "Que se passe-t-il qui déclenche l'accident ?"],
        ["5", "Le dommage", "Quelle est la blessure ?"]
      ],
      exemple: [
        ["Le danger", "Les éclats de bois projetés par la scie."],
        ["L'opérateur", "Kassim."],
        ["La situation dangereuse", "Kassim découpe une planche sans lunettes de protection."],
        ["L'événement dangereux", "Un éclat de bois saute vers son visage."],
        ["Le dommage", "Une blessure à l'œil."]
      ],
      astuce: "Le danger est une chose. Le dommage est une blessure. Je ne les confonds pas.",
      lien: { texte: "M'entraîner avec le jeu du PAD", href: "#/jeu/pad" },
      question: { type: "choix", question: "Dans le schéma du PAD, qu'est-ce que le dommage ?", choix: ["La blessure", "La machine", "La personne"], bon: 0, retour: "Le dommage, c'est la blessure. La personne, c'est l'opérateur." }
    },
    {
      id: "itamami", nom: "L'ITAMaMi", sigle: "I", court: "Quatre cases pour décrire un travail",
      sert: "L'ITAMaMi sert à décrire une situation de travail. Je regarde quatre choses : la personne, ce qu'elle fait, avec quoi, et dans quel lieu.",
      quand: "Je l'utilise pour analyser une situation de travail et chercher d'où vient le problème.",
      lettres: [
        ["I", "Individu", "Qui travaille ? Son âge, sa formation, son expérience."],
        ["Ta", "Tâche", "Que doit faire la personne ?"],
        ["Ma", "Matériel", "Avec quels outils, quelles machines, quels produits ?"],
        ["Mi", "Milieu", "Dans quel lieu ? Avec quel bruit, quelle chaleur, quels horaires ?"]
      ],
      exemple: [
        ["Individu", "Kassim, un élève qui apprend son métier."],
        ["Tâche", "Découper une planche."],
        ["Matériel", "Une scie circulaire, une planche. Il n'a pas ses lunettes de protection."],
        ["Milieu", "L'atelier du lycée, le lundi matin, dans le bruit."]
      ],
      astuce: "Pour retenir : I, Ta, Ma, Mi. L'Individu fait sa Tâche avec du Matériel, dans un Milieu.",
      question: { type: "choix", question: "Dans l'ITAMaMi, où est-ce que je range « la scie circulaire » ?", choix: ["Matériel", "Milieu", "Tâche"], bon: 0, retour: "La scie est un outil : elle va dans « Matériel ». L'atelier, lui, va dans « Milieu »." }
    },
    {
      id: "causes", nom: "Le schéma cause-conséquence", sigle: "CC", court: "Relier ce qui provoque et ce qui en découle",
      sert: "Ce schéma range une situation en trois temps : ce qui provoque le problème, le problème, puis ce qu'il entraîne.",
      quand: "Je l'utilise pour comprendre pourquoi un problème arrive et ce qu'il change pour la personne.",
      lettres: [
        ["1", "Les causes", "Pourquoi le problème arrive-t-il ? Elles viennent avant."],
        ["2", "Le problème", "Que se passe-t-il ?"],
        ["3", "Les conséquences", "Qu'est-ce que cela entraîne ? Elles viennent après."]
      ],
      exemple: [
        ["Les causes", "Kassim ne porte pas ses lunettes. La scie projette des éclats."],
        ["Le problème", "Un éclat de bois saute dans son œil."],
        ["Les conséquences", "Kassim est blessé à l'œil. Il doit arrêter son travail pour être soigné."]
      ],
      astuce: "Pour trouver une cause, je demande « pourquoi ? ». Pour trouver une conséquence, je demande « et après ? ».",
      question: { type: "choix", question: "« Kassim ne porte pas ses lunettes. » Dans le schéma, c'est…", choix: ["Une cause", "Le problème", "Une conséquence"], bon: 0, retour: "C'est une cause : elle vient avant l'accident et elle l'explique." }
    },
    {
      id: "5m", nom: "Les 5M", sigle: "5M", court: "Cinq familles pour chercher les causes",
      sert: "Les 5M sont cinq familles de causes. Elles commencent toutes par la lettre M. Elles m'aident à ne rien oublier quand je cherche d'où vient un problème.",
      quand: "Je les utilise quand un problème a plusieurs causes. Je regarde les familles une par une.",
      lettres: [
        ["M", "Main-d'œuvre", "Les personnes : formation, fatigue, expérience."],
        ["M", "Matériel", "Les machines et les outils."],
        ["M", "Matière", "Ce que l'on transforme ou que l'on utilise."],
        ["M", "Méthode", "La façon de faire, les consignes."],
        ["M", "Milieu", "Le lieu : bruit, lumière, chaleur, place."]
      ],
      exempleTitre: "Le problème : Kassim est blessé à l'œil. Voici des causes possibles.",
      exemple: [
        ["Main-d'œuvre", "Kassim apprend encore son métier. Il n'a pas mis ses lunettes."],
        ["Matériel", "La scie circulaire projette des éclats."],
        ["Matière", "Le bois fait des éclats quand on le coupe."],
        ["Méthode", "Personne n'a vérifié les protections avant de commencer."],
        ["Milieu", "L'atelier est bruyant. C'est difficile de se concentrer."]
      ],
      astuce: "Je cherche au moins une cause dans chaque famille. Si une famille reste vide, ce n'est pas grave.",
      question: { type: "choix", question: "Dans les 5M, où est-ce que je range « l'atelier est bruyant » ?", choix: ["Milieu", "Matériel", "Méthode"], bon: 0, retour: "Le bruit de l'atelier fait partie du lieu de travail : c'est le Milieu." }
    },
    {
      id: "ishikawa", nom: "Le diagramme d'Ishikawa", sigle: "Ishi", court: "Chercher toutes les causes d'un problème", schema: "poisson",
      sert: "Ce diagramme est le dessin des 5M. Il ressemble à une arête de poisson. La tête, c'est le problème. Chaque arête est une famille de causes.",
      quand: "Je l'utilise quand un problème a plusieurs causes et que je veux toutes les trouver. On s'en sert surtout en Bac Pro.",
      lettres: [
        ["M", "Main-d'œuvre", "Les personnes : formation, fatigue, expérience."],
        ["M", "Matériel", "Les machines et les outils."],
        ["M", "Matière", "Ce que l'on transforme ou que l'on utilise."],
        ["M", "Méthode", "La façon de faire, les consignes."],
        ["M", "Milieu", "Le lieu : bruit, lumière, chaleur, place."]
      ],
      exempleTitre: "Le problème : Kassim est blessé à l'œil. Voici des causes possibles.",
      exemple: [
        ["Main-d'œuvre", "Kassim apprend encore son métier. Il n'a pas mis ses lunettes."],
        ["Matériel", "La scie circulaire projette des éclats."],
        ["Matière", "Le bois fait des éclats quand on le coupe."],
        ["Méthode", "Personne n'a vérifié les protections avant de commencer."],
        ["Milieu", "L'atelier est bruyant. C'est difficile de se concentrer."]
      ],
      astuce: "J'écris le problème dans la tête du poisson. Ensuite, je cherche au moins une cause par arête.",
      question: { type: "choix", question: "Dans le diagramme d'Ishikawa, que met-on dans la tête du poisson ?", choix: ["Le problème", "Les solutions", "Le nom de l'élève"], bon: 0, retour: "La tête du poisson, c'est le problème. Les arêtes sont les causes." }
    }
  ]
};
