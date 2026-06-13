/**
 * seedData — Remplit Firestore avec des données de démo au premier lancement.
 *
 * Crée 2 conversations entre 'user_buyer_1' et 'user_seller_1' autour de 2 produits.
 * Ne fait rien si la collection 'conversations' contient déjà des documents.
 */
import firestore from '@react-native-firebase/firestore';
import {USERS} from '../context/AuthContext';

const DEMO_PRODUCTS = [
  {
    id: 'product_1',
    title: 'iPhone 12 — 128Go (état neuf)',
    image: 'https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=400',
    price: 4500,
  },
  {
    id: 'product_2',
    title: 'Vélo VTT Decathlon Rockrider',
    image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=400',
    price: 1800,
  },
];

export const seedFirestoreIfEmpty = async () => {
  try {
    const snapshot = await firestore()
      .collection('conversations')
      .limit(1)
      .get();

    if (!snapshot.empty) {
      console.log('[seed] Firestore déjà initialisé, skip.');
      return;
    }

    console.log('[seed] Initialisation des données de démo...');

    const now = firestore.FieldValue.serverTimestamp();
    const buyer = USERS.buyer;
    const seller = USERS.seller;

    for (const product of DEMO_PRODUCTS) {
      const convRef = await firestore().collection('conversations').add({
        participants: [buyer._id, seller._id],
        buyerId: buyer._id,
        buyerName: buyer.name,
        buyerAvatar: buyer.avatar,
        sellerId: seller._id,
        sellerName: seller.name,
        sellerAvatar: seller.avatar,
        product: product,
        lastMessage: {
          text: 'Salut, ton article est toujours dispo ?',
          createdAt: now,
          senderId: buyer._id,
        },
        createdAt: now,
        updatedAt: now,
      });

      // Quelques messages d'exemple
      await convRef.collection('messages').add({
        text: 'Salut, ton article est toujours dispo ?',
        createdAt: now,
        user: {_id: buyer._id, name: buyer.name, avatar: buyer.avatar},
        type: 'text',
      });

      await convRef.collection('messages').add({
        text: 'Oui, toujours disponible !',
        createdAt: firestore.Timestamp.fromMillis(Date.now() + 1000),
        user: {_id: seller._id, name: seller.name, avatar: seller.avatar},
        type: 'text',
      });
    }

    console.log('[seed] Données de démo créées avec succès.');
  } catch (error) {
    console.warn('[seed] Erreur :', error.message);
  }
};
