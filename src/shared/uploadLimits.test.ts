import { test } from "node:test";
import assert from "node:assert/strict";
import { isAttachmentTooLarge, attachmentTooLargeMessage, MAX_ATTACHMENT_MB } from "./uploadLimits.js";

test("isAttachmentTooLarge: até 10 MB passa, acima não", () => {
  assert.equal(isAttachmentTooLarge(MAX_ATTACHMENT_MB * 1024 * 1024), false);
  assert.equal(isAttachmentTooLarge(MAX_ATTACHMENT_MB * 1024 * 1024 + 1), true);
  assert.equal(isAttachmentTooLarge(100 * 1024 * 1024), true);
  assert.equal(isAttachmentTooLarge(0), false);
});

test("attachmentTooLargeMessage: cita o arquivo e o limite em linguagem simples", () => {
  const msg = attachmentTooLargeMessage("livro.pdf");
  assert.match(msg, /livro\.pdf/);
  assert.match(msg, /10 MB/);
});
