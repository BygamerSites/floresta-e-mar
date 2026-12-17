# Floresta e Mar

Versão corrigida do protótipo em HTML.

## Atualizações de terror e armas
- a doze Romero foi removida da jogabilidade; a pistola permanece como arma disponível;
- a pistola usa o áudio original de disparo da doze, com volume reforçado, e mantém a recarga original da pistola;
- somente o som de morte tipo “hee” foi removido; os gritos e gemidos de horror durante o combate foram mantidos;
- caixas quebradas com `V` agora têm som próprio de madeira rachando e estilhaços;
- `J` liga e desliga a lanterna;
- transições de animação suavizadas com fade;
- cenário escurecido, com névoa fria, menos luzes e menos elementos coloridos;
- zumbis com textura normal e pontos vermelhos brilhantes nos olhos; sem sombras, partículas solares ou reflexos fortes no mar;
- na morte do jogador, a risada fica mais alta, a lanterna e a pistola são removidas da visão e o soldado aparece caindo no chão antes da tela de morte;
- feedback imediato de munição e retículo no tiro.

Abra `index.html` em um navegador moderno. O áudio é habilitado após iniciar o jogo, respeitando a política de autoplay do navegador.

## Arquivos de áudio

Os WAV em `audio/` são versões antigas dos sons da doze: `doze-shot.wav`, `doze-reload.wav` e `doze-empty.wav`. A pistola usa o áudio original de disparo da doze embutido no `index.html`, além de `ammo-change-horror.mp3` para a recarga. Os efeitos externos são `box-break-horror.mp3`, `zombie-death-horror.mp3`, `horror-splash.mp3`, `bone-break-horror.mp3` e `flesh-tear-horror.mp3`. O modelo Romero permanece apenas como dado legado embutido e não é uma arma jogável.
