---
id: contratos-readme
tipo: indice
status: ativo
data: 2026-08-19
fontes:
  - docs-v2/pt-BR/adr/ADR-028-contratos-natureza-e-lugar.md
---

# Contratos

O pilar que possui **o contrato e a prova**, nunca a implementação. Não depende
de nada; Avelino, Marilda e Ilda dependem dele.

Não recebe nome próprio porque não tem agência: nada aqui executa.

## Layout

```
spec/           prosa normativa — ontologia, portas, declaração, perfil, piso
schema/         os mesmos, em forma de dado — carregados em produção
conformidade/   suítes executáveis — CI de quem implementa, nunca em produção
```

## Estado

| | |
| :--- | :--- |
| `schema/tipos-canonicos.json` | tipos numérico e temporal (ADR-036) |
| `conformidade/vetores-tipos-canonicos.json` | 18 vetores — 9 válidos, 9 que devem ser recusados |
| `conformidade/validar.mjs` | validador sem dependências |
| `spec/` | vazio — a ontologia é o próximo |

## Uso por um projeto consumidor

Os artefatos de conformidade são feitos para serem **copiados**, não importados
como pacote. Enquanto o repositório novo não existe, uma dependência de build
acoplaria o consumidor a um corpus em migração.

```bash
node conformidade/validar.mjs
```

Sai `0` se todos os vetores conformarem, `1` com o detalhe de cada divergência.
O consumidor copia os dois arquivos e roda no seu próprio CI.

Quando `contratos/` virar pacote versionado, o mesmo validador passa a ser
importado, e a cópia é substituída sem mudar o comportamento.

## Por que os vetores inválidos importam mais que os válidos

Um vetor válido prova que a forma certa passa. Um vetor inválido prova que a
forma **errada não passa** — inclusive a forma anterior, que é a que sobrevive
por inércia numa migração.

`forma-antiga-securitizadora` existe exatamente para isso: se alguém gravar
`{ value, type, decimals }`, o CI para.
