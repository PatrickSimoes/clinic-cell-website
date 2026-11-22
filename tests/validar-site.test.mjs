/**
 * Regras de validação dos dados editados à mão (src/lib/validar-site.js), que fazem o build falhar.
 * Cada regra listada no README ("O build confere o preenchimento desses dados") tem aqui um caso
 * que precisa ser reprovado: se uma regra deixar de funcionar, o teste falha antes de o site ir
 * para o ar.
 *
 * Uso: npm test   (roda no CI antes do build)
 */
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { site } from '../src/config/site.js';
import { areasDeServico } from '../src/content/servicos.js';
import { textos } from '../src/content/textos.js';
import { textos as textosEs } from '../src/content/textos.es.js';
import { problemasNosDados, validarSite } from '../src/lib/validar-site.js';

const IMAGENS = areasDeServico.map((a) => a.id);
/** Uma avaliação bem preenchida, para os testes das avaliações partirem de um caso válido. */
const AVALIACAO = {
  id: 'maria-2026-03',
  nome: 'Maria S.',
  texto: 'Atendimento muito bom.',
  origem: 'google',
  nota: 5,
  data: '2026-03',
  permissao: true,
};

/** Problemas encontrados depois de alterar uma cópia dos dados reais do site. */
function problemas(alterar = () => {}) {
  const dados = {
    site: structuredClone(site),
    areas: structuredClone(areasDeServico),
    avaliacoes: [{ ...AVALIACAO }],
    textos: { pt: textos, es: textosEs },
    imagens: [...IMAGENS],
  };
  alterar(dados);
  return problemasNosDados(dados.site, dados.areas, {
    imagens: dados.imagens,
    avaliacoes: dados.avaliacoes,
    textos: dados.textos,
  });
}

/** A alteração precisa gerar um problema que contenha o trecho esperado. */
function reprova(alterar, trecho) {
  const lista = problemas(alterar);
  assert.ok(lista.some((p) => p.includes(trecho)), `esperava um problema com "${trecho}"; veio: ${JSON.stringify(lista)}`);
}

/** A alteração não pode gerar nenhum problema. */
function aceita(alterar) {
  assert.deepEqual(problemas(alterar), []);
}

/** Cópia dos textos em espanhol com uma alteração no grupo `hero`. */
function heroEs(mudar) {
  const hero = { ...textosEs.hero };
  mudar(hero);
  return { ...textosEs, hero };
}

test('os dados reais do site passam', () => aceita());

describe('WhatsApp', () => {
  test('número do link fora do formato', () => reprova((d) => (d.site.whatsapp.numero = '41 9507-9359'), 'whatsapp.numero'));
  test('dígito trocado no número exibido', () => reprova((d) => (d.site.whatsapp.exibicao = '(41) 99507-9358'), 'whatsapp.exibicao'));
  test('dígito trocado no número internacional', () =>
    reprova((d) => (d.site.whatsapp.internacional = '+55 41 99507-9358'), 'whatsapp.internacional'));
  test('o 9 a mais entre o link e o número exibido é aceito', () => aceita((d) => (d.site.whatsapp.numero = '5541995079359')));
  test('mensagem vazia', () => reprova((d) => (d.site.whatsapp.mensagens.geral = ' '), 'whatsapp.mensagens.geral está vazia'));
  test('mensagem sem a versão em espanhol', () =>
    reprova((d) => delete d.site.whatsapp.mensagensEs.geral, 'whatsapp.mensagensEs.geral'));
  test('mensagem só em espanhol', () =>
    reprova((d) => (d.site.whatsapp.mensagensEs.extra = 'Hola'), 'whatsapp.mensagensEs.extra existe só em espanhol'));
});

describe('endereço e mapa', () => {
  test('CEP sem hífen', () => reprova((d) => (d.site.endereco.cep = '83065470'), 'endereco.cep "83065470" inválido'));
  test('CEP vazio (null) é aceito', () => aceita((d) => (d.site.endereco.cep = null)));
  test('rua vazia', () => reprova((d) => (d.site.endereco.logradouro = ''), 'endereco.logradouro está vazio'));
  test('coordenada fora do mapa', () => reprova((d) => (d.site.geo.latitude = 200), 'latitude ou longitude inválida'));
  test('Place ID fora do formato', () => reprova((d) => (d.site.mapa.placeId = 'x'), 'mapa.placeId "x" inválido'));
});

describe('horários', () => {
  test('dia da semana inválido', () => reprova((d) => (d.site.horarios[0].dias[2] = 'quartas'), 'dia "quartas" inválido'));
  test('dia com acento e maiúscula é aceito', () => aceita((d) => (d.site.horarios[0].dias[1] = 'Terça')));
  test('dia repetido no mesmo horário', () => reprova((d) => d.site.horarios[0].dias.push('segunda'), 'está repetido'));
  test('dois horários que se sobrepõem no mesmo dia', () =>
    reprova((d) => d.site.horarios.push({ dias: ['sexta'], abre: '09:00', fecha: '16:00' }), 'se sobrepõe'));
  test('duas faixas no mesmo dia, sem sobreposição, são aceitas', () =>
    aceita((d) => {
      d.site.horarios[1].fecha = '12:00';
      d.site.horarios.push({ dias: ['sabado'], abre: '13:00', fecha: '16:00' });
    }));
  test('horário fora do formato "HH:MM"', () => reprova((d) => (d.site.horarios[0].abre = '9h'), 'abre "9h" inválido'));
  test('abre depois de fechar', () =>
    reprova((d) => Object.assign(d.site.horarios[0], { abre: '19:00', fecha: '09:00' }), 'precisa ser antes do de fechar'));
  test('sem horários (null) é aceito', () => aceita((d) => (d.site.horarios = null)));
});

describe('redes sociais', () => {
  test('endereço sem https', () =>
    reprova((d) => d.site.redesSociais.push({ nome: 'Instagram', url: 'http://instagram.com/x' }), 'url precisa começar com https://'));
});

describe('serviços', () => {
  test('id fora do formato', () => reprova((d) => (d.areas[0].id = 'Tela e Carcaça'), 'o id precisa ter só letras minúsculas'));
  test('id repetido', () => reprova((d) => (d.areas[1].id = d.areas[0].id), 'id repetido'));
  test('área sem nome', () => reprova((d) => (d.areas[0].nome = ''), 'nome está vazio'));
  test('área sem mensagem do WhatsApp', () => reprova((d) => (d.areas[0].mensagemWhatsApp = ''), 'mensagemWhatsApp está vazio'));
  test('lista de serviços vazia', () => reprova((d) => (d.areas[0].servicos = []), 'precisa ser uma lista com pelo menos um serviço'));
  test('o mesmo serviço em duas áreas', () =>
    reprova((d) => d.areas[1].servicos.push(d.areas[0].servicos[0].toUpperCase()), 'está repetido (já aparece em'));
  test('confirmado com aspas', () => reprova((d) => (d.areas[0].confirmado = 'true'), 'confirmado precisa ser true ou false'));
  test('área sem imagem', () =>
    reprova((d) => (d.imagens = d.imagens.filter((id) => id !== d.areas[0].id)), `falta a imagem src/assets/servicos/${areasDeServico[0].id}`));
  test('área sem tradução', () => reprova((d) => delete d.areas[0].es, 'falta a tradução para o espanhol'));
  test('tradução com outro número de serviços', () =>
    reprova((d) => d.areas[0].es.servicos.pop(), 'es.servicos precisa ter a tradução de cada serviço'));
});

describe('textos em espanhol', () => {
  test('texto que falta em espanhol', () =>
    reprova((d) => (d.textos.es = heroEs((h) => delete h.titulo)), 'falta textos.hero.titulo em espanhol'));
  test('texto que existe só em espanhol', () =>
    reprova((d) => (d.textos.es = heroEs((h) => (h.extra = 'x'))), 'textos.hero.extra existe só em espanhol'));
  test('texto vazio só em espanhol', () =>
    reprova((d) => (d.textos.es = heroEs((h) => (h.titulo = ''))), 'textos.hero.titulo está vazio em espanhol'));
});

describe('avaliações', () => {
  test('sem permissão do cliente (não pode nem ficar no arquivo)', () =>
    reprova((d) => (d.avaliacoes[0].permissao = false), 'avaliação sem permissão do cliente'));
  test('permissão com aspas', () => reprova((d) => (d.avaliacoes[0].permissao = 'true'), 'permissao precisa ser true (sem aspas)'));
  test('permissão ausente', () => reprova((d) => delete d.avaliacoes[0].permissao, 'permissao precisa ser true'));
  test('id repetido', () => reprova((d) => d.avaliacoes.push({ ...AVALIACAO }), 'id repetido'));
  test('sem nome', () => reprova((d) => (d.avaliacoes[0].nome = ''), 'falta o nome'));
  test('sem texto', () => reprova((d) => (d.avaliacoes[0].texto = ''), 'falta o texto da avaliação'));
  test('origem desconhecida', () => reprova((d) => (d.avaliacoes[0].origem = 'instagram'), "origem precisa ser 'google' ou 'whatsapp'"));
  test('nota fora de 1 a 5', () => reprova((d) => (d.avaliacoes[0].nota = 6), 'nota precisa ser um número inteiro de 1 a 5'));
  test('nota numa avaliação do WhatsApp', () =>
    reprova((d) => (d.avaliacoes[0].origem = 'whatsapp'), 'nota só existe nas avaliações do Google'));
  test('data fora do formato "AAAA-MM"', () => reprova((d) => (d.avaliacoes[0].data = '03/2026'), 'data "03/2026" inválida'));
});

describe('validarSite (o que o build chama)', () => {
  const opcoes = { imagens: IMAGENS, avaliacoes: [], textos: { pt: textos, es: textosEs } };
  test('com os dados reais, não interrompe o build', () => {
    assert.doesNotThrow(() => validarSite(site, areasDeServico, opcoes));
  });
  test('com um erro, interrompe o build e diz o que corrigir', () => {
    const errado = structuredClone(site);
    errado.endereco.cep = '83065470';
    assert.throws(() => validarSite(errado, areasDeServico, opcoes), /corrija antes de publicar[\s\S]*endereco\.cep/);
  });
});
