/**
 * chatService — Toutes les opérations Firestore liées au chat.
 *
 * Modèle de données :
 *   conversations/{conversationId}
 *     - participants: [userId, userId]
 *     - buyerId, buyerName, sellerId, sellerName
 *     - product: { id, title, image, price }
 *     - lastMessage: { text, createdAt, senderId }
 *     - updatedAt
 *
 *   conversations/{conversationId}/messages/{messageId}
 *     - text
 *     - createdAt (Timestamp)
 *     - user: { _id, name, avatar }
 *     - type: 'text' | 'offer' | 'offer_response'
 *     - offer (si type=offer): { amount, status }
 */
import firestore from '@react-native-firebase/firestore';

/** Liste les conversations de l'utilisateur courant (temps réel). */
export const subscribeToConversations = (userId, callback) => {
  return firestore()
    .collection('conversations')
    .where('participants', 'array-contains', userId)
    .orderBy('updatedAt', 'desc')
    .onSnapshot(
      snapshot => {
        const convs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        callback(convs);
      },
      error => {
        console.warn('subscribeToConversations error:', error);
      },
    );
};

/** Écoute en temps réel les messages d'une conversation. */
export const subscribeToMessages = (conversationId, callback) => {
  return firestore()
    .collection('conversations')
    .doc(conversationId)
    .collection('messages')
    .orderBy('createdAt', 'desc') // descending car GiftedChat utilise inverted={true}
    .onSnapshot(
      snapshot => {
        const messages = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            _id: doc.id,
            text: data.text || '',
            createdAt: data.createdAt?.toDate() || new Date(),
            user: data.user,
            type: data.type || 'text',
            offer: data.offer || null,
          };
        });
        callback(messages);
      },
      error => {
        console.warn('subscribeToMessages error:', error);
      },
    );
};

/** Envoie un message texte normal. */
export const sendMessage = async (conversationId, message, currentUserId) => {
  const msg = {
    text: message.text,
    createdAt: firestore.FieldValue.serverTimestamp(),
    user: message.user,
    type: 'text',
  };

  // Écriture en batch pour atomicité
  const conversationRef = firestore()
    .collection('conversations')
    .doc(conversationId);

  await conversationRef.collection('messages').add(msg);

  await conversationRef.update({
    lastMessage: {
      text: message.text,
      createdAt: firestore.FieldValue.serverTimestamp(),
      senderId: currentUserId,
    },
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
};
