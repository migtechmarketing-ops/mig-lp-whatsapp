// Idioma da LP: o deploy troca o <html lang> das LPs com "lang": "es" no partners.json.
// Sem isso, tudo fica em português (padrão de todas as outras LPs).
const lang = document.documentElement.lang.toLowerCase().startsWith('es') ? 'es' : 'pt'

const TEXTS = {
  pt: {
    heroTitle: 'Sua jornada de imigração profissional para os EUA começa com estratégia',
    heroText:
      'Converse com um especialista da MIG e descubra quais caminhos existem para sua profissão e qual pode ser o próximo passo da sua preparação.',
    whatsappButton: 'Continuar no WhatsApp',
    ctaTitle: 'Quer entender qual caminho faz sentido para você?',
    ctaButton: 'Fale com o especialista',
  },
  es: {
    heroTitle: 'Tu camino de inmigración profesional a Estados Unidos comienza con estrategia',
    heroText:
      'Habla con un especialista de MIG y descubre qué caminos existen para tu profesión y cuál puede ser el próximo paso de tu preparación.',
    whatsappButton: 'Continuar en WhatsApp',
    ctaTitle: '¿Quieres entender qué camino tiene sentido para ti?',
    ctaButton: 'Habla con el especialista',
  },
}

export const t = TEXTS[lang]
