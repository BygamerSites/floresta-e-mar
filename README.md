# Floresta e Mar

Versão corrigida do protótipo em HTML.

## Atualizações de terror e armas
- modelo Romero da doze embutido no HTML, com animações de equipar, disparar, recarregar e coronhada (`V`);
- a doze usa apenas 1 cartucho e conserva o áudio original de disparo;
- novos MP3 fortes para o disparo da pistola, troca/recarga e morte dos zumbis;
- transições de animação suavizadas com fade;
- cenário escurecido, com névoa fria, menos luzes e menos elementos coloridos;
- zumbis com silhueta avermelhada para continuarem assustadores e visíveis;
- feedback imediato de munição e retículo no tiro.

Abra `index.html` em um navegador moderno. O áudio é habilitado após iniciar o jogo, respeitando a política de autoplay do navegador.

## Arquivos de áudio

Os WAV em `audio/` são as versões exportadas dos sons da doze: `doze-shot.wav`, `doze-reload.wav` e `doze-empty.wav`. O jogo usa `pistol-shot-horror.mp3`, `ammo-change-horror.mp3` e `zombie-death-horror.mp3` para os novos efeitos. O áudio original da doze continua embutido no `index.html`; o modelo Romero também está embutido e o GLB não é distribuído no repositório.
