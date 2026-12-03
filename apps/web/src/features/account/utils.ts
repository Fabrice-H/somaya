import { ACCOUNT_RESET_PATH, RESET_CODE_LENGTH } from "./constants";

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const national = digits.startsWith("225") ? digits.slice(3) : digits;
  if (national.length < 4) return "votre numéro";
  return `${national.slice(0, 2)} •• •• •• ${national.slice(-2)}`;
}

export function formatResetCode(code: string): string {
  return code.length === RESET_CODE_LENGTH ? `${code.slice(0, 3)} ${code.slice(3)}` : code;
}

export function buildResetCodeMessage(code: string, minutes: number): string {
  return `SO'MAYA : votre code pour créer un nouveau mot de passe est ${code}. Il est valable ${minutes} minutes. Si vous n'avez rien demandé, ignorez ce message.`;
}

export function buildAdminResetMessage(firstName: string, code: string, minutes: number, siteUrl: string): string {
  const greeting = firstName ? `Bonjour ${firstName},` : "Bonjour,";
  return `${greeting} voici votre code SO'MAYA pour créer un nouveau mot de passe : ${code}. Il est valable ${minutes} minutes. Saisissez-le ici : ${siteUrl}${ACCOUNT_RESET_PATH}?etape=code`;
}

export function buildResetHelpMessage(identifier: string): string {
  return `Bonjour, j'ai oublié mon mot de passe SO'MAYA. Pouvez-vous m'envoyer un code de réinitialisation pour le compte ${identifier} ?`;
}
