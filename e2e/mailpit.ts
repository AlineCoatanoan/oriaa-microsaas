import { expect, type APIRequestContext } from '@playwright/test';
import { MAILPIT_URL } from './e2e-env';

/**
 * Lecture des e-mails reçus par Mailpit, le faux serveur d'e-mails,
 * par son API HTTP (http://localhost:8025/api/v1).
 */

/** Vide la boîte de réception : le test ne lira que ses propres e-mails. */
export async function deleteAllEmails(request: APIRequestContext) {
  const response = await request.delete(`${MAILPIT_URL}/api/v1/messages`);
  expect(response.ok()).toBe(true);
}

/** Attend l'e-mail envoyé à cette adresse, puis renvoie son texte. */
export async function readLastEmailTo(
  request: APIRequestContext,
  email: string,
) {
  let id: string | undefined;
  // L'envoi prend un instant : on interroge Mailpit jusqu'à recevoir l'e-mail
  await expect
    .poll(async () => {
      const response = await request.get(`${MAILPIT_URL}/api/v1/search`, {
        params: { query: `to:${email}` },
      });
      const { messages } = (await response.json()) as {
        messages: { ID: string }[];
      };
      id = messages[0]?.ID;
      return id;
    })
    .toBeDefined();

  const response = await request.get(`${MAILPIT_URL}/api/v1/message/${id}`);
  const { Text } = (await response.json()) as { Text: string };
  return Text;
}
