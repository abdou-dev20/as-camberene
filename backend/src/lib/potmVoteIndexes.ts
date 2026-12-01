import { PlayerOfMonthVote } from '../models/PlayerOfMonth.model';

/** Code MongoDB « NamespaceNotFound » : la collection n'existe pas encore. */
const NAMESPACE_NOT_FOUND = 26;

const isNamespaceNotFound = (error: unknown): boolean =>
  (error as { code?: number })?.code === NAMESPACE_NOT_FOUND ||
  /ns does not exist/i.test((error as Error)?.message ?? '');

/**
 * Retire l'ancien index unique (poll, user), remplacé par (poll, voter_key),
 * puis crée les index du modèle. Sur une base neuve, la collection des votes
 * n'existe pas encore : il n'y a alors rien à retirer.
 */
export const ensurePotmVoteIndexes = async (): Promise<void> => {
  try {
    const indexes = await PlayerOfMonthVote.collection.indexes();
    if (indexes.some((index) => index.name === 'poll_1_user_1')) {
      await PlayerOfMonthVote.collection.dropIndex('poll_1_user_1');
    }
  } catch (error) {
    if (!isNamespaceNotFound(error)) throw error;
  }
  await PlayerOfMonthVote.createIndexes();
};
