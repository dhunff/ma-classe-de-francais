/* Phần 0 Giáo trình B1: bài củng cố và bài xếp lớp 40 câu (12 nền A2, 14 Chặng 1, 14 Chặng 2 và 3).
 * Thứ tự câu của bài xếp lớp là thứ tự chặng: đừng xáo. Lời giải viết bằng tiếng Pháp. */
export default ({ them, q, d }) => {
  them({ id: "gtb1p01", bai: "b1-p0-cau-truc", ten: "Bạn nhớ cấu trúc đề DELF B1 chưa?", consigne: ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."], cau: () => [
    q("Combien de mots faut-il écrire au minimum pour la production écrite ?", "160 mots", ["60 mots", "250 mots"], "60 mots, c'est le minimum de chaque texte au niveau A2."),
    q("Combien de fois entend-on chaque document à l'oral ?", "Deux fois", ["Une fois", "Trois fois"]),
    q("Quelle partie de l'oral peut-on préparer pendant 10 minutes ?", "L'expression d'un point de vue (partie 3)", ["L'entretien dirigé (partie 1)", "L'exercice en interaction (partie 2)"], "Les parties 1 et 2 se font sans préparation."),
    q("Dans l'exercice 1 de lecture, que faut-il faire ?", "Cocher oui ou non pour chaque document et chaque critère", ["Résumer quatre articles", "Associer des dialogues à des situations"], "Il y a 4 documents et 4 critères, donc 16 cases."),
    q("Combien de temps dure la compréhension des écrits ?", "45 minutes", ["30 minutes", "1 heure"]),
    q("À une question « Vrai ou faux », vous devez :", "seulement choisir vrai ou faux", ["copier la phrase du texte", "corriger la phrase fausse"]),
  ] });
  them({ id: "gtb1p02", bai: "b1-p0-cham-diem", ten: "Đậu hay chưa đậu?", consigne: ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."], cau: () => [
    q("Hoa a 11 à l'oral, 14 en lecture, 12 à l'écrit et 13 en production orale. Résultat ?", "Elle a réussi.", ["Elle a échoué : le total est trop bas.", "Elle a échoué : une note est inférieure à 5."], "Le total est de 50 et aucune note n'est inférieure à 5."),
    q("Nam a 20, 21, 4 à l'écrit et 18. Résultat ?", "Il a échoué : une note est inférieure à 5.", ["Il a réussi.", "Il a échoué : le total est trop bas."], "Le total est de 63, mais 4 est une note éliminatoire."),
    q("Lan a écrit un texte de 75 mots. Quelle note reçoit-elle pour l'écrit ?", "0 sur 25", ["La moitié des points", "2 points de moins"], "Un texte de 79 mots ou moins reçoit zéro."),
    q("Combien de critères y a-t-il pour noter la production écrite ?", "Cinq critères sur 5 points", ["Deux critères sur 12,5 points", "Dix critères sur 2,5 points"]),
    q("Vous écrivez à une directrice et vous utilisez « tu ». Quel critère est touché ?", "L'adéquation sociolinguistique", ["Le lexique", "La cohérence"], "Ce critère concerne le choix de tu ou vous et les formules de politesse."),
    q("Le sujet demande de raconter ET de donner votre avis. Vous racontez seulement. Quel critère est touché ?", "La réalisation de la tâche", ["La morphosyntaxe", "Le lexique"], "Il faut faire tout ce que le sujet demande."),
  ] });

  them({ id: "gtb1p0xl", bai: "b1-p0-xep-lop", ten: "Bài kiểm tra xếp lớp B1", consigne: ["Répondez aux questions. Si vous ne savez pas, passez à la question suivante.", "Trả lời các câu hỏi. Không biết thì chuyển sang câu sau."], cau: () => [
    /* 12 câu nền A2 */
    q("Hier soir, nous ___ au restaurant.", "sommes allés", ["avons allé", "allons"], "Aller se conjugue avec être au passé composé."),
    q("Quand j'étais petit, je ___ au foot tous les jours.", "jouais", ["ai joué", "joue"], "C'est une habitude dans le passé : imparfait."),
    q("Tu connais mes cousins ? Oui, je ___ ai rencontrés à Noël.", "les", ["leur", "en"], "On rencontre quelqu'un : le pronom est direct."),
    q("J'ai téléphoné à ma mère. Je ___ ai raconté mon voyage.", "lui", ["la", "leur"], "On raconte quelque chose à quelqu'un : lui."),
    q("Cet hôtel est ___ que l'autre : il coûte 40 euros de moins.", "moins cher", ["plus cher", "aussi cher"]),
    q("L'année prochaine, elle ___ ses études à Lyon.", "finira", ["finissait", "a fini"], "« L'année prochaine » demande un futur."),
    q("Tu veux du gâteau ? Non merci, j'___ ai déjà mangé.", "en", ["y", "le"], "« Du gâteau » devient « en »."),
    q("C'est un film ___ tout le monde adore.", "que", ["qui", "où"], "« Que » est le complément du verbe « adorer »."),
    d("S'il fait beau demain, nous ___ à la plage. (aller, futur)", "irons"),
    d("Il est malade : il ___ rester au lit. (devoir, présent)", "doit"),
    d("Elle s'est ___ à sept heures. (se lever, passé composé)", "levée"),
    q("Vous ne pouvez pas venir à une fête. Vous écrivez :", "Je suis désolé, mais je ne suis pas libre samedi.", ["Je suis ravi de venir samedi.", "Tu n'es pas libre samedi ?"]),
    /* 14 câu Chặng 1 */
    q("Quand je suis arrivée, le film ___ déjà commencé.", "avait", ["a", "était"], "L'action est antérieure à une autre action passée : plus-que-parfait."),
    q("J'habite à Lille ___ trois ans.", "depuis", ["il y a", "pendant"], "La situation continue : présent + depuis."),
    q("Pourquoi votre frère ___ refusé ce poste ?", "a-t-il", ["il a", "a il"], "Avec un nom sujet, on ajoute un pronom après le verbe et un « t » entre deux voyelles."),
    q("Vous n'aimez pas le café ? ___ , beaucoup !", "Si", ["Oui", "Non"], "On répond « si » à une question négative."),
    d("Elle était fatiguée parce qu'elle ___ mal dormi. (avoir, plus-que-parfait)", "avait"),
    q("Tu as donné les clés à Paul ? Oui, je ___ ai données.", "les lui", ["lui les", "leur les"], "L'ordre est : le, la, les, puis lui, leur."),
    q("Tu penses à ton examen ? Oui, j'___ pense tout le temps.", "y", ["en", "le"], "Penser à quelque chose : y."),
    q("À votre place, je ___ avec les voisins.", "discuterais", ["discuterai", "discutais"], "Pour donner un conseil, on utilise le conditionnel."),
    d("Vous ___ m'aider, s'il vous plaît ? (pouvoir, demande polie)", "pourriez"),
    q("Dès que j'___ mes affaires, je t'appellerai.", "aurai rangé", ["ai rangé", "rangeais"], "L'action est terminée avant une autre action future : futur antérieur."),
    q("La chambre est sale et bruyante. À la réception, vous voulez faire une ___ .", "réclamation", ["réservation", "randonnée"], "Une réclamation exprime un problème et demande une solution."),
    q("Notre vol a été annulé. Nous voulons :", "être remboursés", ["être inscrits", "être embauchés"], "On rembourse l'argent d'un service annulé."),
    q("Mon voisin et moi, nous nous sommes disputés, puis nous avons trouvé un ___ .", "compromis", ["conflit", "loyer"], "Un compromis est une solution que les deux personnes acceptent."),
    q("Un « ancien hôtel », c'est :", "un bâtiment qui n'est plus un hôtel", ["un hôtel très vieux", "un hôtel très connu"], "Avant le nom, « ancien » veut dire « qui ne l'est plus »."),
    /* 14 câu Chặng 2 và 3 */
    q("Il faut que tu ___ à l'heure.", "sois", ["es", "seras"], "« Il faut que » est suivi du subjonctif."),
    q("Je ne pense pas qu'il ___ raison.", "ait", ["a", "aura"], "Avec une opinion négative, on emploie le subjonctif."),
    q("Si j'avais plus de temps, je ___ du sport.", "ferais", ["ferai", "faisais"], "Si + imparfait demande le conditionnel."),
    q("Elle a appris l'espagnol en ___ des séries.", "regardant", ["regarder", "regardé"], "« En » + participe présent exprime la manière."),
    q("Je suis content que vous ___ venir.", "puissiez", ["pouvez", "pourrez"], "Après un sentiment, on emploie le subjonctif."),
    q("Il me demande ___ je suis libre ce soir.", "si", ["que", "est-ce que"], "Une question à laquelle on répond par oui ou non devient « si » au discours indirect."),
    q("Je n'ai ___ dormi ___ mangé depuis hier.", "ni, ni", ["pas, pas", "ou, ou"], "« Ne... ni... ni » nie deux éléments."),
    q("C'est le livre ___ j'ai besoin.", "dont", ["que", "où"], "Avoir besoin de quelque chose : dont."),
    q("___ me plaît dans cette ville, c'est le calme.", "Ce qui", ["Ce que", "Ce dont"], "« Ce qui » est le sujet du verbe « plaît »."),
    d("Ce pont ___ construit l'année prochaine. (être, futur, voix passive)", "sera"),
    q("Beaucoup de déchets ___ par les habitants le week-end dernier.", "ont été ramassés", ["ont ramassé", "sont ramassé"], "Au passif, le participe s'accorde avec le sujet."),
    q("___ la pluie, le festival a eu un grand succès.", "Malgré", ["Même si", "Pourtant"], "« Malgré » est suivi d'un nom."),
    q("La mairie a créé une piste cyclable pour que les enfants ___ rouler en sécurité.", "puissent", ["peuvent", "pourront"], "« Pour que » est suivi du subjonctif."),
    q("Vous défendez une idée, puis vous la nuancez. Vous dites :", "C'est vrai que c'est pratique ; cependant, cela coûte cher.", ["C'est pratique, donc cela coûte cher.", "C'est pratique parce que cela coûte cher."], "« Cependant » introduit une opposition."),
  ] });
};
