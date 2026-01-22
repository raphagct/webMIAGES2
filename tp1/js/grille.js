import Cookie from "./cookie.js";
import { create2DArray } from "./utils.js";

/* Classe principale du jeu, c'est une grille de cookies. Le jeu se joue comme
Candy Crush Saga etc... c'est un match-3 game... */
export default class Grille {

  cookieSelectionnes = [];
  /**
   * Constructeur de la grille
   * @param {number} l nombre de lignes
   * @param {number} c nombre de colonnes
   */
  constructor(l, c) {
    this.l = l;
    this.c = c;

    this.tabcookies = this.remplirTableauDeCookies(6);
  }

  /**
   * parcours la liste des divs de la grille et affiche les images des cookies
   * correspondant à chaque case. Au passage, à chaque image on va ajouter des
   * écouteurs de click et de drag'n'drop pour pouvoir interagir avec elles
   * et implémenter la logique du jeu.
   */
  showCookies() {
    let caseDivs = document.querySelectorAll("#grille div");

    caseDivs.forEach((div, index) => {
      // on calcule la ligne et la colonne de la case
      // index est le numéro de la case dans la grille
      // on sait que chaque ligne contient this.c colonnes
      // er this.l lignes
      // on peut en déduire la ligne et la colonne
      // par exemple si on a 9 cases par ligne et qu'on
      // est à l'index 4
      // on est sur la ligne 0 (car 4/9 = 0) et
      // la colonne 4 (car 4%9 = 4)
      let ligne = Math.floor(index / this.c);
      let colonne = index % this.c;

      console.log(
        "On remplit le div index=" + index + " l=" + ligne + " col=" + colonne
      );

      // on récupère le cookie correspondant à cette case
      let cookie = this.tabcookies[ligne][colonne];
      // on récupère l'image correspondante
      let img = cookie.htmlImage;

      img.onclick = (event) => {
        console.log(
          "On a cliqué sur la ligne " + ligne + " et la colonne " + colonne
        );
        //let cookieCliquee = this.getCookieFromLC(ligne, colonne);
        console.log("Le cookie cliqué est de type " + cookie.type);

        // test : si on a cliqué sur un cookie déjà sélectionné
        // on le désélectionne et on ne fait rien.
        if (cookie.isSelectionnee()) {
          cookie.deselectionnee();
          // on la retire du tableau des cookies sélectionnés
          this.cookieSelectionnes = [];
          return;
        }

        // highlight + changer classe CSS
        cookie.selectionnee();

        // A FAIRE : tester combien de cookies sont sélectionnées
        // si 0 on ajoute le cookie cliqué au tableau
        // si 1 on ajoute le cookie cliqué au tableau
        // et on essaie de swapper
        if (this.cookieSelectionnes.length == 0) {
          console.log("1er cookie select");
          this.cookieSelectionnes.push(cookie);
        } else if (this.cookieSelectionnes.length == 1) {
          console.log("2eme cookie select");
          this.cookieSelectionnes.push(cookie);
          Cookie.swapCookies(
            this.cookieSelectionnes[0],
            this.cookieSelectionnes[1]
          );
          this.cookieSelectionnes = [];
        }
      };

      // A FAIRE : ecouteur de drag'n'drop
      img.ondragstart = (event) => {
        event.dataTransfer.setData(
          "text/plain",
          JSON.stringify(event.target.dataset)
        );
      };
      img.ondragover = (event) => {
        event.preventDefault();
      };
      img.ondragenter = () => {
        img.classList.add("grilleDragOver");
      };
      img.ondragleave = () => {
        img.classList.remove("grilleDragOver");
      };
      img.ondrop = (event) => {
        img.classList.remove("grilleDragOver");
        let position = JSON.parse(event.dataTransfer.getData("text/plain"));
        let cookie1 = this.getCookieFromLC(position.ligne, position.colonne);
        let cookie2 = this.getCookieFromImage(event.target);

        Cookie.swapCookies(cookie1, cookie2);
      };

      // on affiche l'image dans le div pour la faire apparaitre à l'écran.
      div.innerHTML = "";
      div.appendChild(img);
    });
  }

  // inutile ?
  getCookieFromLC(ligne, colonne) {
    return this.tabcookies[ligne][colonne];
  }

  getCookieFromImage(img) {
    // On récupère la ligne et la colonne dans l'image,
    // utilisation de l'affectation par décomposition (destructuring assigment),
    // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Op%C3%A9rateurs/Affecter_par_d%C3%A9composition
    let [l, c] = Cookie.getLigneColonneFromImg(img);
    //console.log("ligne col image = " + l + " " + c);

    //à partir de la ligne et de la colonne on retrouve l'objet cookie associé à l'image
    // cliquée
    return this.getCookieFromLC(l, c);
  }

  /**
   * Initialisation du niveau de départ. Le paramètre est le nombre de cookies différents
   * dans la grille. 4 types (4 couleurs) = facile de trouver des possibilités de faire
   * des groupes de 3. 5 = niveau moyen, 6 = niveau difficile
   *
   * Améliorations : 1) s'assurer que dans la grille générée il n'y a pas déjà de groupes
   * de trois. 2) S'assurer qu'il y a au moins 1 possibilité de faire un groupe de 3 sinon
   * on a perdu d'entrée. 3) réfléchir à des stratégies pour générer des niveaux plus ou moins
   * difficiles.
   *
   * On verra plus tard pour les améliorations...
   */
  remplirTableauDeCookies(nbDeCookiesDifferents) {
    // créer un tableau vide de 9 cases pour une ligne
    // en JavaScript on ne sait pas créer de matrices
    // d'un coup. Pas de new tab[3][4] par exemple.
    // Il faut créer un tableau vide et ensuite remplir
    // chaque case avec un autre tableau vide
    // Faites ctrl-click sur la fonction create2DArray
    // pour voir comment elle fonctionne
    let tab = create2DArray(this.l);

    // remplir
    for (let l = 0; l < this.l; l++) {
      for (let c = 0; c < this.c; c++) {
        // on génère un nombre aléatoire entre 0 et nbDeCookiesDifferents-1
        const type = Math.floor(Math.random() * nbDeCookiesDifferents);
        //console.log(type)
        tab[l][c] = new Cookie(type, l, c);
      }
    }

    return tab;
  }

  testComboSurLigne(ligne) {
    // Détecte tous les groupes horizontaux de 3+ et marque les images concernées.
    for (let c = 0; c <= this.c - 3; c++) {
      let cookie1 = this.tabcookies[ligne][c];
      let cookie2 = this.tabcookies[ligne][c + 1];
      let cookie3 = this.tabcookies[ligne][c + 2];

      if (!cookie1 || !cookie2 || !cookie3) continue;

      if (cookie1.type === cookie2.type && cookie2.type === cookie3.type) {
        cookie1.htmlImage.classList.add("cookiesDansAlignement");
        cookie2.htmlImage.classList.add("cookiesDansAlignement");
        cookie3.htmlImage.classList.add("cookiesDansAlignement");
      }
    }
  }

  testComboSurColonne(colonne) {
    // Détecte tous les groupes verticaux de 3+ et marque les images concernées.
    for (let l = 0; l <= this.l - 3; l++) {
      let cookie1 = this.tabcookies[l][colonne];
      let cookie2 = this.tabcookies[l + 1][colonne];
      let cookie3 = this.tabcookies[l + 2][colonne];

      if (!cookie1 || !cookie2 || !cookie3) continue;

      if (cookie1.type === cookie2.type && cookie2.type === cookie3.type) {
        cookie1.htmlImage.classList.add("cookiesDansAlignement");
        cookie2.htmlImage.classList.add("cookiesDansAlignement");
        cookie3.htmlImage.classList.add("cookiesDansAlignement");
      }
    }
  }

  testComboSurToutesLesColonnes() {
    // on appelle testComboSurColonne pour chaque colonne
    for (let c = 0; c < this.c; c++) {
      this.testComboSurColonne(c);
    }
  }

  testComboSurToutesLesLignes() {
    // on appelle testComboSurLigne pour chaque ligne
    for (let l = 0; l < this.l; l++) {
      this.testComboSurLigne(l);
    }
  }

  testCombos() {
    this.testComboSurToutesLesLignes();
    this.testComboSurToutesLesColonnes();
    this.supprimmerCookiesAlignes();
  }

  faireChuterToutesColonnes() {
    for (let c = 0; c < this.c; c++) {
      this.faireChuterColonne(c);
    }
  }

  supprimmerCookiesAlignes() {
    // Supprime dans le DOM + dans la matrice (case = null)
    let cookiesAvecBordure = document.querySelectorAll(".cookiesDansAlignement");
    cookiesAvecBordure.forEach((img) => {
      let [l, c] = Cookie.getLigneColonneFromImg(img);
      l = Number(l);
      c = Number(c);

      // sécurité: si l'image n'a plus de parent, skip
      if (img.parentElement) img.remove();

      if (
        Number.isFinite(l) &&
        Number.isFinite(c) &&
        l >= 0 &&
        l < this.l &&
        c >= 0 &&
        c < this.c
      ) {
        this.tabcookies[l][c] = null;
      }
    });
  }

  faireChuterColonne(colonne) {
    // Version "machine à états" (switch) inspirée de la correction :
    // - on détermine l'état initial selon si la case du bas est vide ou non
    // - on cherche une case vide ou non vide selon l'état
    // - on fait chuter en utilisant swapCookies

    const CHERCHE_NON_VIDE_AU_DESSUS = "chercheNonVideAuDessus";
    const REMONTE_JUSQUA_VIDE = "remonteJusquaVide";
    const FINI = "Fini";

    let etat = FINI;
    let ligneCourante = this.l - 1;

    // Déterminer l'état initial
    if (this.caseVide(ligneCourante, colonne)) {
      etat = CHERCHE_NON_VIDE_AU_DESSUS;
    } else {
      etat = REMONTE_JUSQUA_VIDE;
    }

    do {
      switch (etat) {
        case CHERCHE_NON_VIDE_AU_DESSUS: {
          // On cherche la première case non vide au-dessus de la case vide
          let ligneCaseNonVide = ligneCourante - 1;
          while (ligneCaseNonVide >= 0 && this.tabcookies[ligneCaseNonVide][colonne] === null) {
            ligneCaseNonVide--;
          }
          
          if (ligneCaseNonVide < 0) {
            // Plus rien à faire chuter
            etat = FINI;
          } else {
            // On fait chuter le cookie de ligneCaseNonVide vers ligneCourante
            const cookieSrc = this.tabcookies[ligneCaseNonVide][colonne];
            
            // Créer un cookie temporaire à la destination pour pouvoir utiliser swapCookies
            const cookieTemp = new Cookie(cookieSrc.type, ligneCourante, colonne);
            this.tabcookies[ligneCourante][colonne] = cookieTemp;
            
            // Utiliser swapCookies pour échanger les types
            Cookie.swapCookies(cookieSrc, cookieTemp);
            
            // Mettre à jour les positions dans la grille
            this.tabcookies[ligneCourante][colonne] = cookieSrc;
            this.tabcookies[ligneCaseNonVide][colonne] = null;
            
            // Mettre à jour les coordonnées et dataset du cookie source
            cookieSrc.ligne = ligneCourante;
            cookieSrc.htmlImage.dataset.ligne = ligneCourante;
            cookieSrc.htmlImage.dataset.colonne = colonne;
            
            // Supprimer l'image du cookie temporaire du DOM si elle existe
            if (cookieTemp.htmlImage.parentElement) {
              cookieTemp.htmlImage.parentElement.removeChild(cookieTemp.htmlImage);
            }
            
            // Déplacer l'image du cookie source dans le DOM
            const destDiv = this.getCaseDiv(ligneCourante, colonne);
            const srcDiv = this.getCaseDiv(ligneCaseNonVide, colonne);
            destDiv.innerHTML = "";
            srcDiv.innerHTML = "";
            destDiv.appendChild(cookieSrc.htmlImage);
            
            // On continue à chercher une autre case vide au-dessus
            ligneCourante--;
            if (ligneCourante < 0) {
              etat = FINI;
            } else if (this.caseVide(ligneCourante, colonne)) {
              etat = CHERCHE_NON_VIDE_AU_DESSUS;
            } else {
              etat = REMONTE_JUSQUA_VIDE;
            }
          }
          break;
        }

        case REMONTE_JUSQUA_VIDE: {
          // On remonte jusqu'à trouver une case vide
          while (ligneCourante >= 0 && !this.caseVide(ligneCourante, colonne)) {
            ligneCourante--;
          }
          
          if (ligneCourante < 0) {
            // Plus de case vide, on a fini
            etat = FINI;
          } else {
            // On a trouvé une case vide, on cherche un cookie non vide au-dessus
            etat = CHERCHE_NON_VIDE_AU_DESSUS;
          }
          break;
        }

        default:
          etat = FINI;
      }
    } while (etat !== FINI);
  }

  cherchePremiereCaseNonVideAPartirDeLaLigneDansColonne(ligneDepart, colonne) {
    console.log("cherchePremiereCaseNonVideAPartirDeLaLigneDansColonne ligneDepart=" + ligneDepart + " colonne=" + colonne);
    for (let l = ligneDepart; l < this.l; l++) {
      let index = l * this.c + colonne;
      console.log("Vérification ligne " + l + " index=" + index);
      if (!this.caseVide(l, colonne)) {
        console.log("Première case non vide à la ligne " + l + " index=" + index);
        return l;
      }
    }
    console.log("Aucune case non vide trouvée au-dessous on renvoie " + this.getIndex(this.l, colonne));
    // on renvoie l'index
    return this.l-1; // dernière ligne
  }

  getIndex(ligne, colonne) {
    return ligne * this.c + colonne;
  }

  getCaseDiv(ligne, colonne) {
    let caseDivs = document.querySelectorAll("#grille div");
    return caseDivs[this.getIndex(ligne, colonne)];
  }

  caseVide(ligne, colonne) {
    // La case est vide si la matrice est à null
    return this.tabcookies[ligne][colonne] === null;
  }
}
