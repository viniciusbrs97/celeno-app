/**
 * Entre a tela e a API, sem Vue: como um dado aparece e o que o formulário envia.
 * `node src/format.check.js` testa.
 */

const plain = (text) => String(text).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');

/** O item (paciente) bate com o filtro digitado, no nome, sem diferença de maiúscula nem acento. */
export const matchesFilter = (item, typed) => {
  const wanted = plain(typed).trim();
  if (!wanted) return true;
  return plain(item.name).includes(wanted);
};

/** '94,5' ou '94.5' → 94.5; vazio ou o que não é número → null. Aceita número também (o form já preenchido). */
export const parseDecimal = (text) => {
  const typed = String(text ?? '').trim().replace(',', '.');
  if (!typed) return null;
  const number = Number(typed);
  if (!Number.isFinite(number)) return null;
  return number;
};

/** 1.65, 2 → '1,65'; sem valor → '—'. */
export const formatDecimal = (value, digits) => {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })
    .format(value);
};

/** '2026-12-23' → '23/12/2026'. A data vem sem hora: nada de fuso no meio. */
export const formatDate = (iso) => {
  if (!iso) return '—';
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
};

/** O corpo do POST e do PUT do paciente: e-mail vazio vai null, a altura com vírgula vira número; as doenças e as
 * medicações vão pelos ids das listas da médica. */
export const patientPayload = (form) => ({
  name: form.name.trim(),
  email: form.email.trim() || null,
  heightM: parseDecimal(form.heightM),
  diseaseIds: form.diseaseIds,
  medicationIds: form.medicationIds,
  nutritionist: Boolean(form.nutritionist)
});

const route = (value, label) => ({
  value, label, short: label.toLocaleLowerCase('pt-BR').replace(' (', ', ').replace(')', '')
});

/** As vias da medicação geral, na ordem do formulário; `short` é a do rótulo ('oral, comprimidos'). */
export const ROUTES = [
  route('subcutaneous', 'Subcutânea'), route('oral_drops', 'Oral (gotas)'), route('oral_tablets', 'Oral (comprimidos)'),
  route('intramuscular', 'Intramuscular'), route('transdermal', 'Transdérmica'), route('sublingual', 'Sublingual'),
  route('intravenous', 'Intravenosa'), route('topical', 'Tópica')
];

export const UNITS = ['mg', 'mcg', 'mg/mL', 'UI', 'mcg/h', '%'];

/** O corpo do POST e do PUT da medicação: as concentrações vêm num texto, separadas por ponto e vírgula
 * ('0,25; 0,5; 1'). A caneta não manda via nem unidade (a API grava subcutânea, em mg); a geral sem concentração não
 * manda unidade. */
// '1.000' ou '12.500,5': como no pt-BR (e na lista), o ponto com três dígitos separa milhar.
const THOUSANDS = /^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/;
const concentrationParts = (text) => text.split(';').map((part) => part.trim()).filter(Boolean);
const parseConcentration = (part) => parseDecimal(THOUSANDS.test(part) ? part.replaceAll('.', '') : part);

/** A frase da primeira concentração que não é número ('0,5mg', '500 mg'); '' quando todas são. */
export const concentrationsProblem = (text) => {
  const unread = concentrationParts(text).find((part) => parseConcentration(part) === null);
  return unread ? `Não entendi “${unread}”: escreva só os números, separados por ponto e vírgula.` : '';
};

export const medicationPayload = (form) => {
  const pen = form.category === 'pen';
  const concentrations = concentrationParts(form.concentrations).map(parseConcentration)
    .filter((value) => value !== null);
  return {
    category: form.category,
    name: form.name.trim(),
    route: pen ? null : form.route || null,
    unit: pen || !concentrations.length ? null : form.unit || null,
    concentrations
  };
};

const DOSE = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });

/** { unit: 'mg', concentrations: [0.25, 0.5, 1] } → '0,25 · 0,5 · 1 mg'; sem nenhuma, o travessão. */
export const formatConcentrations = ({ unit, concentrations }) => {
  if (!concentrations.length) return '—';
  return `${concentrations.map((value) => DOSE.format(value)).join(' · ')} ${unit}`;
};

/** [0.25, 3, 1000] → '0,25; 3; 1000': o campo do formulário de edição, que o medicationPayload lê de volta. */
export const concentrationsText = (concentrations) => concentrations.map((value) => String(value).replace('.', ',')).join('; ');

/** As doses de uma caneta, sempre em mg: [0.5] → '0,5 mg'. */
export const formatDoses = (dosesMg) => formatConcentrations({ unit: 'mg', concentrations: dosesMg });

/** 'Ozempic (caneta)' ou 'Rybelsus (oral, comprimidos)': como a medicação aparece na ficha. */
export const medicationLabel = (medication) => {
  if (medication.category === 'pen') return `${medication.name} (caneta)`;
  const found = ROUTES.find((candidate) => candidate.value === medication.route);
  return `${medication.name} (${found?.short ?? medication.route})`;
};

/** O corpo do POST e do PUT da doença: o CID aparado e em maiúsculas, como a API grava. */
export const diseasePayload = (form) => ({ cid: form.cid.trim().toUpperCase(), name: form.name.trim() });

/** 'E66 · Obesidade': como a doença aparece na ficha. */
export const diseaseLabel = (disease) => `${disease.cid} · ${disease.name}`;

/** A doença bate com o filtro digitado, no CID ou no nome, sem diferença de maiúscula nem acento. */
export const diseaseMatches = (disease, typed) => {
  const wanted = plain(typed).trim();
  return !wanted || plain(disease.cid).includes(wanted) || plain(disease.name).includes(wanted);
};

/** A recusa de apagar da lista o que está em alguma ficha. */
export const inUseSentence = (patients) => `Está na ficha de ${patients} ${patients === 1 ? 'paciente' : 'pacientes'}.`;

/** No formulário de edição, a caneta que ficou salva no lançamento e saiu do catálogo (ou perdeu aquela dose). */
export const KEPT = 'kept';

/** O corpo do POST e do PUT do lançamento: o peso com vírgula vira número; sem caneta, sem dose. Com KEPT, a caneta
 * fica de fora e a API mantém a salva. */
export const followUpPayload = (form) => {
  const body = { date: form.date, weightKg: parseDecimal(form.weightKg) };
  if (form.penId === KEPT) return body;
  return { ...body, penId: form.penId ?? null, doseMg: form.penId ? form.doseMg : null };
};

/** Hoje em 'aaaa-mm-dd', no fuso da unidade: o padrão do campo de data do lançamento. */
export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

/** O link do WhatsApp com a mensagem pronta: a médica escolhe o contato no próprio WhatsApp. */
export const whatsappLink = (link, firstName) => {
  const text = `Olá, ${firstName}! Este é o seu link para acompanhar o tratamento no Celeno: ${link}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
};

const DATE_TIME = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'
});

/** '2026-12-23T13:05:00Z' → '23/12/2026 10:05', no fuso da unidade. */
export const formatDateTime = (iso) => {
  if (!iso) return '—';
  return DATE_TIME.format(new Date(iso)).replace(', ', ' ');
};

/** O que impede a senha do primeiro acesso; '' quando nada. O mínimo é o mesmo da API. */
export const passwordProblem = (password, confirmation) => {
  if (password.length < 8) return 'A senha precisa de 8 caracteres ou mais.';
  if (password !== confirmation) return 'As senhas não batem.';
  return '';
};

/** O corpo do PUT /users/me: o nome e o e-mail aparados; a senha nova vazia é nenhuma (o login não muda). */
export const profilePayload = (form) => ({
  name: form.name.trim(), email: form.email.trim(), currentPassword: form.currentPassword,
  newPassword: form.newPassword || null
});

/** O slogan, debaixo de "Celeno". */
export const SLOGAN = 'Medicina de Família';

/** O tratamento e o primeiro nome: "Dra. Fabíola Souza" vira "Dra. Fabíola"; sem tratamento, só "Fabíola". */
export const shortName = (name) => {
  const [first = '', second = ''] = name.trim().split(/\s+/);
  return /^dra?\.?$/i.test(first) && second ? `${first} ${second}` : first;
};

/** A linha debaixo da marca: o slogan e a médica, como ela escreveu o nome no perfil (a do paciente é a médica dele). */
export const brandLine = (user) => {
  if (user?.role === 'admin') return SLOGAN;  // o admin não é médico: só o slogan
  const doctorName = user?.role === 'patient' ? user.doctorName : user?.name;
  return doctorName ? `${SLOGAN} · ${shortName(doctorName)}` : SLOGAN;
};

/** A senha nova é opcional: com as duas vazias, nada a dizer; só a repetição preenchida não bate. */
export const newPasswordProblem = (newPassword, confirmation) => {
  if (!newPassword) return confirmation ? 'As senhas não batem.' : '';
  return passwordProblem(newPassword, confirmation);
};

/** Um acesso, numa frase: o login ou a leitura da ficha de um paciente. */
export const accessLabel = (access) => {
  if (access.action === 'login') return 'Entrou no sistema';
  return `Abriu os dados de ${access.patientName}`;
};

/** O link do WhatsApp com a mensagem pronta para o médico convidado: o admin escolhe o contato no próprio WhatsApp. */
export const doctorWhatsappLink = (link, name) => {
  const text = `Olá, ${shortName(name)}! Este é o seu link para entrar no Celeno: ${link}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
};

const DOCTOR_STATUS = { pending: 'Convite pendente', expired: 'Convite vencido', active: 'Ativo' };

/** A situação de um médico, na lista do admin. */
export const doctorStatusLabel = (status) => DOCTOR_STATUS[status];

/** O corpo do POST /doctors: o nome e o e-mail aparados. */
export const doctorPayload = (form) => ({ name: form.name.trim(), email: form.email.trim() });

/** As cinco notas do feedback, da 1 à 5. */
export const RATINGS = ['Ruim', 'Regular', 'Bom', 'Muito bom', 'Ótimo'];

/** Uma nota com a palavra: 5 → '5 · Ótimo'. */
export const ratingLabel = (rating) => `${rating} · ${RATINGS[rating - 1]}`;

/** O corpo do POST /feedbacks: a nota e o comentário aparado; vazio é nenhum. */
export const feedbackPayload = (form) => ({ rating: form.rating, comment: form.comment.trim() || null });

const ROLES = { doctor: 'Médico', patient: 'Paciente' };

/** O perfil de quem mandou o feedback, na lista do admin. */
export const roleLabel = (role) => ROLES[role];

/** A linha em cima da lista do admin: 'Média 4,6 de 5 em 12 feedbacks'; '' quando não há nenhum. */
export const feedbackSummary = (feedbacks) => {
  if (!feedbacks.length) return '';
  const average = feedbacks.reduce((sum, { rating }) => sum + rating, 0) / feedbacks.length;
  const count = feedbacks.length === 1 ? '1 feedback' : `${feedbacks.length} feedbacks`;
  return `Média ${average.toFixed(1).replace('.', ',')} de 5 em ${count}`;
};
