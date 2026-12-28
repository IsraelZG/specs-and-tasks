# Proposta Arquitetural: Suíte de Plugins de Mídia & Computação WASM

> **Status:** Proposta de Arquitetura  
> **Data:** 22 de Julho de 2026  
> **Contexto:** Extensão da infraestrutura de plugins de computação da plataforma (`docs/caderno-3-sdk/12-plugins-e-computacao.md`) para suporte a processamento, transcodificação, edição e transcrição de imagens, vídeo e áudio off-main-thread.

---

## 1. Motivação Arquitetural

Durante o desenvolvimento de funcionalidades agênticas e multimodais (como a integração com o browser MCP em `EST-63`), identificou-se a necessidade de tratar payloads de mídia de grande porte (como screenshots em base64, gravações de tela e áudio de voz). 

Guardar imagens de alta resolução inline no SQLite sem tratamento infla a base e degrada o desempenho. Da mesma forma, realizar transformações pesadas de imagens, vídeos e áudios na thread principal de JavaScript congela a interface de usuário (UI).

Para resolver este problema e reaproveitar código, adotamos o conceito de **Plugins de Computação** (`compute`) expostos via **`ComputePort`**, alinhados com a arquitetura descrita no **Caderno 3 do SDK (§12)**. 

### Princípios de Design:
1. **Composabilidade em Camadas:** Separar primitivas de baixo nível (encoders/decoders WASM) de engines de alto nível (editores de timeline, estúdio de imagens e transcrição).
2. **Execução Off-Main-Thread (WASM + Workers):** O processamento pesado roda obrigatoriamente dentro de Web Workers (browser) ou Isolates (Node.js) em WebAssembly para não travar a UI.
3. **Divisão de Bundles:** Três plugins primitivos independentes (Imagem, Vídeo, Áudio) para evitar que a aplicação carregue binários pesados de vídeo (ex: ~20 MB de decoders) quando a necessidade for apenas redimensionar uma imagem.

---

## 2. Visão Geral da Arquitetura em Camadas

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           Aplicações / UIs (Camada 3)                            │
│    [ Editor de Fotos / Canvas ]              [ Editor de Vídeo / Timeline ]     │
└─────────────────────────┬───────────────────────────────────┬───────────────────┘
                          │                                   │
                          ▼                                   ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                   Camada 2: Plugins de Alto Nível & Inteligência                │
│    - @plataforma/plugin-image-editor    (Camadas, filtros, vetores, canvas) │
│    - @plataforma/plugin-video-composer  (Timeline, cortes, transições)      │
│    - @plataforma/plugin-speech-to-text  (Whisper WASM -> Transcrição/Legenda)│
└─────────────────────────┬───────────────────────────────────┬───────────────────┘
                          │                                   │
                          └─────────────────┬─────────────────┘
                                            │ (consome via ComputePort)
                                            ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                   Camada 1: Plugins de Primitivas & Codecs (WASM)                │
│    - @plataforma/plugin-image-processor (Resize, Convert, Quantize)             │
│    - @plataforma/plugin-video-processor (Transcode, Scale, Bitrate)             │
│    - @plataforma/plugin-audio-processor (Resample, Audio Bitrate, Encode)       │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Detalhamento dos Plugins Propostos

---

### Camada 1: Primitivas de Mídia (Low-Level WASM Processors)

#### 1.1 `@plataforma/plugin-image-processor`
* **Motivação:** Tratar imagens recebidas por agentes ou uploads do usuário antes de persistir no banco SQLite. Reduzir resolução, limitar peso em bytes (ex: trava de 2 MiB) e converter formatos pesados.
* **Escopo de Funcionalidades:**
  * Redimensionamento proporcional (Width / Height / Contain / Cover).
  * Conversão entre formatos (JPEG, PNG, WebP, AVIF).
  * Quantização e redução de paleta de cores (otimização de bytes).
  * Ajuste de nível de compressão / qualidade.
* **Repositórios Open-Source de Referência:**
  * **[GoogleChromeLabs/squoosh](https://github.com/GoogleChromeLabs/squoosh)** (`libSquoosh`) — Referência absoluta da indústria com decoders/encoders compilados em WASM (`mozjpeg`, `webp`, `avif`, `oxipng`).
  * **[silvia-odwyer/photon](https://github.com/silvia-odwyer/photon)** — Biblioteca de alta performance em Rust compilada para WebAssembly (4x a 10x mais rápida que JS para operações em pixel).
  * **[node-libraries/wasm-image-optimization](https://github.com/node-libraries/wasm-image-optimization)** — Engine Skia compilada em WASM, ideal para WebP animado e AVIF.

---

#### 1.2 `@plataforma/plugin-video-processor`
* **Motivação:** Permitir que a aplicação processe e converta vídeos diretamente no cliente ou servidor local, sem depender de APIs externas pagas ou dependências instaladas no SO host.
* **Escopo de Funcionalidades:**
  * Redimensionamento de resolução (Scale ex: 1080p → 720p).
  * Ajuste de bitrate de vídeo (kbps) e taxa de quadros (FPS).
  * Transcodificação entre containers e codecs (MP4/H.264, WebM/VP9, MKV).
  * Extração de faixas de áudio e geração de thumbnails de quadros.
* **Repositórios Open-Source de Referência:**
  * **[ffmpegwasm/ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm)** — Port direto do FFmpeg para WebAssembly, permitindo executar comandos completos de transcodificação e escala no navegador/Node.js.
  * **[gpac/mp4box.js](https://github.com/gpac/mp4box.js) + WebCodecs API** — Para demuxing rápido e aceleração de hardware nativa no navegador.

---

#### 1.3 `@plataforma/plugin-audio-processor`
* **Motivação:** Processar gravações de voz e arquivos de áudio separadamente do vídeo com um footprint de memória reduzido.
* **Escopo de Funcionalidades:**
  * Reamostragem de frequência (Resampling ex: 44.1 kHz → 16 kHz para IA de voz).
  * Ajuste de bitrate de áudio (kbps) e quantidade de canais (Mono/Stereo).
  * Conversão de formatos (WAV, MP3, AAC, OGG Opus, FLAC).
* **Repositórios Open-Source de Referência:**
  * **[JorenSix/ffmpeg.audio.wasm](https://github.com/JorenSix/ffmpeg.audio.wasm)** — Build enxuta do FFmpeg focada apenas em áudio (~5 MB em vez de 20+ MB do build completo).
  * **[eshaz/wasm-audio-decoders](https://github.com/eshaz/wasm-audio-decoders)** & **[audiojs/encode](https://github.com/audiojs/encode)** — Módulos WASM minimalistas para codificação MP3 (LAME) e Ogg Opus.

---

### Camada 2: Inteligência e Edição de Alto Nível (High-Level Engines)

#### 2.1 `@plataforma/plugin-speech-to-text`
* **Motivação:** Gerar transcrição e legendamento automático com sincronismo temporal para vídeos e áudios, operando localmente no dispositivo para preservar a privacidade dos dados.
* **Escopo de Funcionalidades:**
  * Transcrição automática de voz para texto (ASR).
  * Marcação de tempo exata por palavra e por frase.
  * Exportação nos formatos padrão de legenda (`.vtt`, `.srt`).
* **Repositórios Open-Source de Referência:**
  * **[ggerganov/whisper.cpp](https://github.com/ggerganov/whisper.cpp)** (`whisper.wasm`) — Modelo Whisper da OpenAI em C++/WASM com aceleração SIMD/WebGPU.
  * **[xenova/transformers.js](https://github.com/xenova/transformers.js)** — Execução de modelos de IA de áudio diretamente em WebAssembly no navegador.

---

#### 2.2 `@plataforma/plugin-image-editor`
* **Motivação:** Fornecer uma interface e engine para edição estática de fotos e imagens baseada em camadas (estilo Figma/Photoshop), independente da timeline de vídeo.
* **Escopo de Funcionalidades:**
  * Gestão de pilha de camadas (*layers*), texto, vetores e imagens sobrepostas.
  * Ajustes finos de imagem (Brilho, Contraste, Saturação, Curvas, Filtros).
  * Ferramentas de corte, rotação e aplicação de marca d'água.
* **Repositórios Open-Source de Referência:**
  * **[scaleflex/filerobot-image-editor](https://github.com/scaleflex/filerobot-image-editor)** — Editor completo e moderno de imagens em JS com suporte a anotações e filtros.
  * **[fabricjs/fabric.js](https://github.com/fabricjs/fabric.js)** & **[konvajs/konva](https://github.com/konvajs/konva)** — Motores de manipulação de Canvas 2D interativo com suporte a camadas e transformações.

---

#### 2.3 `@plataforma/plugin-video-composer`
* **Motivação:** Coordenar a edição não-linear de vídeo e áudio, unindo trilhas, aplicando efeitos de transição e queimando legendas na renderização final.
* **Escopo de Funcionalidades:**
  * Gestão de Timeline multitrilha (vídeo, áudio, legendas, sobreposições de imagem).
  * Execução de cortes, junções (*concat*) e transições.
  * Injeção de legendas geradas pelo `plugin-speech-to-text`.
  * Renderização final delegando a transcodificação pesada para o `plugin-video-processor`.
* **Repositórios Open-Source de Referência:**
  * **FFmpeg Filter Graph (`-filter_complex`)** — Composição avançada multitrilha executada pela engine WASM.
  * **OffscreenCanvas + WebGL** — Para pré-visualização de efeitos e composição em tempo real no cliente.

---

## 4. Plano de Implementação Sugerido

1. **Fase 1 (Primitiva de Imagem):** Criar `@plataforma/plugin-image-processor` com `squoosh` / `photon` para resolver o resize/compressão de base64 no chat e armazenamento de avatars.
2. **Fase 2 (Primitivas de Vídeo & Áudio):** Criar `@plataforma/plugin-video-processor` e `@plataforma/plugin-audio-processor` incorporando builds otimizados de `ffmpeg.wasm`.
3. **Fase 3 (Inteligência & Edição):** Desenvolver `@plataforma/plugin-speech-to-text` (Whisper WASM) e as engines compostas `@plataforma/plugin-image-editor` e `@plataforma/plugin-video-composer`.
