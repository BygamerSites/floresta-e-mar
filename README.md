# Floresta e Mar

Versão corrigida do protótipo em HTML.

## Correções da doze
- removido o áudio MP3 saturado que tocava no disparo;
- criado novo som procedural de disparo, com explosão, ruído e estalo mecânico;
- recarga com cliques metálicos sintetizados;
- transições de animação suavizadas com fade;
- arma afastada do plano de clipping da câmera;
- feedback imediato de munição e retículo no tiro.

Abra `index.html` em um navegador moderno. O áudio é habilitado após iniciar o jogo, respeitando a política de autoplay do navegador.

## Arquivos de áudio

Os WAV em `audio/` são as versões exportadas dos sons novos: `doze-shot.wav`, `doze-reload.wav` e `doze-empty.wav`. O `index.html` mantém a síntese embutida para não depender de caminhos externos.
