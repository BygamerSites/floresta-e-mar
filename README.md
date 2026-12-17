# Floresta e Mar

Versão corrigida do protótipo em HTML.

## Atualizações de terror e armas
- a doze Romero foi removida da jogabilidade; a pistola permanece como arma disponível;
- a pistola usa o áudio original de disparo da doze, com volume reforçado, e mantém a recarga original da pistola;
- a voz/gemido “hee” dos zumbis foi removida; os zumbis agora usam efeitos de impacto, osso quebrando e rasgo de carne;
- transições de animação suavizadas com fade;
- cenário escurecido, com névoa fria, menos luzes e menos elementos coloridos;
- zumbis com textura normal e pontos vermelhos brilhantes nos olhos;
- feedback imediato de munição e retículo no tiro.

Abra `index.html` em um navegador moderno. O áudio é habilitado após iniciar o jogo, respeitando a política de autoplay do navegador.

## Arquivos de áudio

Os WAV em `audio/` são versões antigas dos sons da doze: `doze-shot.wav`, `doze-reload.wav` e `doze-empty.wav`. O jogo usa o áudio original de disparo da doze embutido no `index.html`, além de `ammo-change-horror.mp3` para a recarga. Os efeitos de terror externos são `zombie-death-horror.mp3`, `horror-splash.mp3`, `bone-break-horror.mp3` e `flesh-tear-horror.mp3`. O modelo Romero permanece apenas como dado legado embutido e não é uma arma jogável.
