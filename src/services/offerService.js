/**
 * offerService — Gestion des offres de négociation (style Wallapop).
 *
 * Une offre est un message spécial (type='offer') avec un montant et un statut.
 * Le vendeur peut Accepter ou Refuser, ce qui génère un message de réponse
 * (type='offer_response') et met à jour le statut de l'offre originale.
 */
import firestore from '@react-native-firebase/firestore';

/** L'acheteur envoie une offre. */
export const sendOffer = async (conversationId, amount, user) => {
  const numericAmount = Number(amount);

  if (!numericAmount || numericAmount <= 0) {
    throw new Error('Montant invalide');
  }

  const conversationRef = firestore()
    .collection('conversations')
    .doc(conversationId);

  const msg = {
    text: `Offre: ${numericAmount} MAD`,
    createdAt: firestore.FieldValue.serverTimestamp(),
    user: user,
    type: 'offer',
    offer: {
      amount: numericAmount,
      status: 'pending',
    },
  };

  await conversationRef.collection('messages').add(msg);

  await conversationRef.update({
    lastMessage: {
      text: `💰 Offre: ${numericAmount} MAD`,
      createdAt: firestore.FieldValue.serverTimestamp(),
      senderId: user._id,
    },
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
};

/** Le vendeur répond à une offre (Accepter / Refuser). */
export const respondToOffer = async (
  conversationId,
  messageId,
  accepted,
  responder,
) => {
  const newStatus = accepted ? 'accepted' : 'rejected';
  const conversationRef = firestore()
    .collection('conversations')
    .doc(conversationId);

  // 1) Met à jour le statut de l'offre originale
  await conversationRef.collection('messages').doc(messageId).update({
    'offer.status': newStatus,
  });

  // 2) Ajoute un message de réponse dans le fil
  const responseText = accepted ? '✅ Offre acceptée' : '❌ Offre refusée';

  await conversationRef.collection('messages').add({
    text: responseText,
    createdAt: firestore.FieldValue.serverTimestamp(),
    user: responder,
    type: 'offer_response',
    offer: {status: newStatus},
  });

  // 3) Met à jour le dernier message de la conv
  await conversationRef.update({
    lastMessage: {
      text: responseText,
      createdAt: firestore.FieldValue.serverTimestamp(),
      senderId: responder._id,
    },
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
};
