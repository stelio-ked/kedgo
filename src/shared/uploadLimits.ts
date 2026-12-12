/** Tamanho máximo de um arquivo anexado (documento do Cofre e arquivo do chat), em MB. */
export const MAX_ATTACHMENT_MB = 10;

export function isAttachmentTooLarge(sizeBytes: number): boolean {
  return sizeBytes > MAX_ATTACHMENT_MB * 1024 * 1024;
}

export function attachmentTooLargeMessage(fileName: string): string {
  return `O arquivo "${fileName}" é grande demais. O limite é de ${MAX_ATTACHMENT_MB} MB por arquivo. Reduza o tamanho ou envie outro arquivo.`;
}
