# SIA · Servidor de transcrição (Whisper self-hosted)

A SIA usa Whisper para transcrever áudio do botão de mic. O frontend é genérico · ele fala a interface **OpenAI-compatível** (multipart `file` + `model` + `language`). Qualquer backend que exponha esse contrato funciona sem mudar uma linha de código.

Endpoint configurado via env:

```bash
VITE_SIA_TRANSCRIBE_URL=https://seu-servidor.smartleader.com/v1/audio/transcriptions
VITE_SIA_TRANSCRIBE_AUTH_TOKEN=seu-token-bearer  # opcional
```

Sem `VITE_SIA_TRANSCRIBE_URL`, o mic devolve transcrições mockadas (frases canned rotacionadas) · útil pra dev sem infra montada.

## Contrato do request

```http
POST {VITE_SIA_TRANSCRIBE_URL}
Content-Type: multipart/form-data
Authorization: Bearer {VITE_SIA_TRANSCRIBE_AUTH_TOKEN}   # se definido
```

**Body** (multipart form-data):

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `file` | Blob/File | sim | Áudio gravado · MIME `audio/webm`, `audio/mp4` ou `audio/ogg` |
| `model` | string | sim | `whisper-1` (compat OpenAI · servidor pode ignorar e usar o que tiver) |
| `language` | string | sim | Código ISO 639-1 da língua · `pt` por padrão (configurável via opções) |
| `prompt` | string | não | Contexto opcional pra biased decoding · raramente usado |

## Contrato da response

**200 OK** · JSON:

```json
{
  "text": "Transcrição completa do áudio..."
}
```

**4xx / 5xx** · text body com mensagem de erro · o frontend mostra os primeiros 200 caracteres no banner de erro do componente de gravação.

## Implementações compatíveis

### Opção 1 · `whisper.cpp` server (C++ · CPU eficiente)

Repo: [ggerganov/whisper.cpp](https://github.com/ggerganov/whisper.cpp/tree/master/examples/server)

```bash
# Build whisper.cpp
git clone https://github.com/ggerganov/whisper.cpp
cd whisper.cpp && make
bash ./models/download-ggml-model.sh base   # ~150MB

# Sobe servidor
./server -m models/ggml-base.bin --host 0.0.0.0 --port 8080
```

Endpoint: `http://localhost:8080/inference` · params via form-data · response em JSON com `{ text: "..." }`. Compatível com o frontend sem ajuste.

Pros: leve, roda em CPU, baixa latência, OSS. Cons: implementa subset da API OpenAI · sem `prompt` advanced.

### Opção 2 · `faster-whisper-server` (Python · GPU/CPU)

Repo: [fedirz/faster-whisper-server](https://github.com/fedirz/faster-whisper-server)

```bash
docker run --gpus all -p 8000:8000 \
  -v hf-models:/root/.cache/huggingface \
  -e WHISPER__MODEL=Systran/faster-whisper-large-v3 \
  fedirz/faster-whisper-server:latest-cuda
```

Endpoint padrão: `http://localhost:8000/v1/audio/transcriptions` · OpenAI-compat completo (incluindo `prompt`, `temperature`, `response_format`). Para CPU, use `:latest-cpu`.

Pros: API mais completa, modelos grandes viáveis, escalável. Cons: stack maior (Python + Docker), GPU recomendada para `large-v3`.

### Opção 3 · `whisper-asr-webservice` (Python · alternativa)

Repo: [ahmetoner/whisper-asr-webservice](https://github.com/ahmetoner/whisper-asr-webservice)

Image Docker pronta. Endpoint diferente (`/asr`) · precisaria adapter no frontend. Não recomendado a menos que você tenha razão específica.

## Considerações de produção

- **CORS**: configurar `Access-Control-Allow-Origin` para o domínio do Nutshell. Ambos servers acima têm flag.
- **Auth**: o frontend manda `Bearer` se `VITE_SIA_TRANSCRIBE_AUTH_TOKEN` for setado. Validar no servidor (proxy reverso ou middleware no app).
- **Tamanho de arquivo**: gravações típicas são 100KB-2MB. Configurar limite generoso no nginx/server (ex: `client_max_body_size 25M`).
- **Latência**: Whisper-base CPU costuma fazer ~2-3x realtime. Whisper-large GPU faz ~0.3x realtime. Se o user esperar mais de ~5s na maioria das requests, considerar modelo menor ou GPU.
- **Privacidade**: dados de RH podem ser sensíveis. Hospedar no mesmo VPC do Nutshell garante que áudio nunca sai da infra Smartleader.

## Como testar localmente

1. Subir whisper.cpp server (Opção 1) na porta 8080
2. `cp .env.example .env.local`
3. Setar `VITE_SIA_TRANSCRIBE_URL=http://localhost:8080/inference`
4. `npm run nutshell:wake` e gravar áudio · transcrição vem real
