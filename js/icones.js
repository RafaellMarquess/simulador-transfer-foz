// Ícones: o sprite <symbol> fica no index.html. Substitui a biblioteca Font Awesome inteira.
export const icone = (nome, classe = "") =>
  `<svg class="ic ${classe}" aria-hidden="true"><use href="#i-${nome}"/></svg>`;
