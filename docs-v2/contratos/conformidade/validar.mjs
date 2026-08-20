#!/usr/bin/env node
/**
 * Validador dos tipos canônicos (ADR-036). Sem dependências, de propósito:
 * este arquivo é COPIADO para o projeto consumidor, não importado como pacote.
 *
 *   node validar.mjs                       # roda os vetores de conformidade
 *   import { validar } from './validar.mjs' # valida um valor no seu código
 *
 * ponytail: checagem à mão em vez de JSON Schema runtime. São 6 tipos fechados;
 * puxar ajv custaria mais que o que ele validaria. Se os tipos crescerem, trocar.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const INT = /^-?(0|[1-9][0-9]*)$/;
const ISO_DUR = /^P(?:[0-9]+Y)?(?:[0-9]+M)?(?:[0-9]+D)?$/;
const YMD = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
const YM = /^[0-9]{4}-[0-9]{2}$/;
const CODE = /^[A-Z][A-Z0-9_]{2,63}$/;
const UNIT_SYSTEMS = ['iso4217', 'unece_rec20'];

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isScale = (v) => Number.isInteger(v) && v >= 0 && v <= 18;

/** Recusa campo não previsto — é o que pega a forma antiga sobrevivendo. */
function extras(valor, permitidos) {
  return Object.keys(valor).filter((k) => !permitidos.includes(k));
}

const TIPOS = {
  Amount(v) {
    if (!isObj(v)) return 'esperado objeto';
    const e = [];
    if (typeof v.value !== 'string') e.push('value: inteiro precisa ser texto (JSON não tem int64)');
    else if (!INT.test(v.value)) e.push(`value: "${v.value}" não é inteiro sem sinal decimal`);
    if (typeof v.unit !== 'string' || !v.unit) e.push('unit: ausente');
    if (!UNIT_SYSTEMS.includes(v.unit_system)) e.push(`unit_system: ausente ou desconhecido (${UNIT_SYSTEMS.join('|')})`);
    if (!isScale(v.scale)) e.push('scale: inteiro 0..18, nunca string');
    const x = extras(v, ['value', 'unit', 'unit_system', 'scale']);
    if (x.length) e.push(`campos não previstos: ${x.join(', ')}`);
    return e.length ? e.join(' · ') : null;
  },
  Rate(v) {
    if (!isObj(v)) return 'esperado objeto';
    const e = [];
    if (typeof v.mantissa !== 'string' || !INT.test(v.mantissa)) e.push('mantissa: inteiro como texto');
    if (!isScale(v.scale)) e.push('scale: inteiro 0..18');
    if (typeof v.period !== 'string' || !ISO_DUR.test(v.period)) e.push('period: duração ISO 8601 (P1M) — taxa sem período é ambiguidade');
    const x = extras(v, ['mantissa', 'scale', 'period']);
    if (x.length) e.push(`campos não previstos: ${x.join(', ')}`);
    return e.length ? e.join(' · ') : null;
  },
  Instant(v) {
    return Number.isInteger(v) ? null : 'esperado inteiro em ms Unix';
  },
  CivilDate(v) {
    if (!isObj(v)) return 'esperado objeto — data civil não é instante';
    const e = [];
    if (typeof v.date !== 'string' || !YMD.test(v.date)) e.push('date: YYYY-MM-DD');
    if (typeof v.tz !== 'string' || v.tz.length < 3) e.push('tz: obrigatório (IANA) — sem fuso o horário de verão desloca a data');
    const x = extras(v, ['date', 'tz']);
    if (x.length) e.push(`campos não previstos: ${x.join(', ')}`);
    return e.length ? e.join(' · ') : null;
  },
  Period(v) {
    return typeof v === 'string' && YM.test(v) ? null : 'esperado YYYY-MM (competência é ano-mês)';
  },
  /** ADR-039. A CLASSE decide se o nó de comando entra no grafo — por isso é a forma, não um campo. */
  SyncError(v) {
    if (!isObj(v)) return 'esperado objeto';
    if (v.class === 'unauthorized' || v.class === 'malformed') {
      const razoes = v.class === 'unauthorized'
        ? ['signature_invalid', 'ucan_invalid', 'capability_insufficient', 'binding_absent']
        : ['unknown_version', 'schema_violation', 'frame_too_large', 'decode_failed'];
      const e = [];
      if (!razoes.includes(v.reason)) e.push(`reason: esperado um de ${razoes.join('|')}`);
      const x = extras(v, ['class', 'reason']);
      if (x.length) e.push(`campos não previstos: ${x.join(', ')}`);
      return e.length ? e.join(' · ') : null;
    }
    if (v.class === 'domain_rule') {
      const e = [];
      if (typeof v.code !== 'string' || !CODE.test(v.code)) e.push('code: MAIUSCULA_COM_UNDERSCORE, declarado na SPEC do domínio');
      if (typeof v.specification !== 'string' || !v.specification) e.push('specification: qual SPEC declarou o código');
      const x = extras(v, ['class', 'code', 'specification']);
      if (x.length) e.push(`campos não previstos: ${x.join(', ')}`);
      return e.length ? e.join(' · ') : null;
    }
    return 'class: esperado unauthorized | domain_rule | malformed';
  },
};

/** @returns {string|null} mensagem de erro, ou null se conforme. */
export function validar(tipo, valor) {
  const f = TIPOS[tipo];
  if (!f) return `tipo desconhecido: ${tipo}`;
  return f(valor);
}

function main() {
  const url = new URL('./vetores-tipos-canonicos.json', import.meta.url);
  const vet = JSON.parse(readFileSync(url, 'utf8'));
  let falhas = 0;

  for (const c of vet.validos) {
    const erro = validar(c.tipo, c.valor);
    if (erro) { falhas++; console.log(`✗ ${c.nome}: deveria passar — ${erro}`); }
  }
  for (const c of vet.invalidos) {
    const erro = validar(c.tipo, c.valor);
    if (!erro) { falhas++; console.log(`✗ ${c.nome}: deveria falhar (${c.porque})`); }
  }

  const total = vet.validos.length + vet.invalidos.length;
  console.log(falhas
    ? `\n${falhas} de ${total} vetores falharam.`
    : `${total} vetores conformes (${vet.validos.length} válidos, ${vet.invalidos.length} recusados corretamente).`);
  process.exit(falhas ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
