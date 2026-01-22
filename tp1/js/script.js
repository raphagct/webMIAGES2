import Grille from "./grille.js";

// 1 On définit une sorte de "programme principal"
// le point d'entrée du code qui sera appelée dès que la
// page ET SES RESSOURCES sont chargées

window.onload = init;

let grille;

function init() {
  console.log("Page et ressources prêtes à l'emploi");
  // appelée quand la page et ses ressources sont prêtes.
  // On dit aussi que le DOM est ready (en fait un peu plus...)

  grille = new Grille(9, 9);
  grille.showCookies();

  // ecouteur de clic sur le bouton de test
  let testAlignementBtn = document.querySelector("#testAlignementBtn");
  testAlignementBtn.onclick = (event) => {
    console.log("On clique sur le bouton de test d'alignement");
    let nbAlignes = grille.testCombos();
  }

  // ecouteur de clic sur le bouton de chute
  let chuteBtn = document.querySelector("#chuteBtn");
  chuteBtn.onclick = (event) => {
    console.log("On clique sur le bouton de chute");
    grille.faireChuterToutesColonnes();
  }
}
