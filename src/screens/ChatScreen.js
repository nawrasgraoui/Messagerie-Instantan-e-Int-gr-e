/**
 * ChatScreen — Fenêtre de Chat (Livrable UX/UI #2 + #3)
 *
 * - Utilise react-native-gifted-chat (recommandé par le cahier des charges)
 * - Bulles distinctes : acheteur à droite (orange), vendeur à gauche (gris)
 * - Horodatage sur chaque message
 * - inverted={true} → liste inversée (perf, bas vers haut)
 * - Bouton "Faire une offre" en haut (visible côté acheteur uniquement)
 * - Carte d'offre dans le fil avec boutons Accepter/Refuser (côté vendeur)
 */
import React, {useState, useEffect, useCallback, useLayoutEffect} from 'react';
import {
  View,
  StyleSheet,
  Image,
  Text,
  TouchableOpacity,
} from 'react-native';
import {GiftedChat, Bubble, Send} from 'react-native-gifted-chat';
import {useAuth} from '../context/AuthContext';
import {subscribeToMessages, sendMessage} from '../services/chatService';
import {sendOffer, respondToOffer} from '../services/offerService';
import OfferCard from '../components/OfferCard';
import OfferModal from '../components/OfferModal';

const ChatScreen = ({route, navigation}) => {
  const {conversation} = route.params;
  const {currentUser} = useAuth();
  const [messages, setMessages] = useState([]);
  const [offerModalVisible, setOfferModalVisible] = useState(false);

  const isBuyer = currentUser._id === conversation.buyerId;
  const otherUserName = isBuyer ? conversation.sellerName : conversation.buyerName;

  /** Souscription temps réel aux messages */
  useEffect(() => {
    const unsubscribe = subscribeToMessages(conversation.id, setMessages);
    return () => unsubscribe();
  }, [conversation.id]);

  /** En-tête personnalisé : photo produit + nom de l'interlocuteur */
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View style={styles.headerContainer}>
          <Image
            source={{uri: conversation.product?.image}}
            style={styles.headerImage}
          />
          <View style={styles.headerTextWrap}>
            <Text style={styles.headerName} numberOfLines={1}>
              {otherUserName}
            </Text>
            <Text style={styles.headerProduct} numberOfLines={1}>
              {conversation.product?.title} · {conversation.product?.price} MAD
            </Text>
          </View>
        </View>
      ),
    });
  }, [navigation, conversation, otherUserName]);

  /** Envoi d'un message normal */
  const onSend = useCallback(
    (newMessages = []) => {
      const msg = newMessages[0];
      sendMessage(conversation.id, msg, currentUser._id).catch(err =>
        console.warn('sendMessage error:', err),
      );
    },
    [conversation.id, currentUser._id],
  );

  /** L'acheteur envoie une offre */
  const handleMakeOffer = amount => {
    sendOffer(conversation.id, amount, {
      _id: currentUser._id,
      name: currentUser.name,
      avatar: currentUser.avatar,
    }).catch(err => console.warn('sendOffer error:', err));
    setOfferModalVisible(false);
  };

  /** Le vendeur accepte ou refuse une offre */
  const handleOfferResponse = (messageId, accepted) => {
    respondToOffer(conversation.id, messageId, accepted, {
      _id: currentUser._id,
      name: currentUser.name,
      avatar: currentUser.avatar,
    }).catch(err => console.warn('respondToOffer error:', err));
  };

  /** Rendu personnalisé : offres = carte, sinon bulles classiques */
  const renderBubble = props => {
    const {currentMessage} = props;

    if (currentMessage.type === 'offer' && currentMessage.offer) {
      const isSentByMe = currentMessage.user?._id === currentUser._id;
      // Seul le destinataire d'une offre en attente peut répondre
      const canRespond = !isSentByMe && currentMessage.offer?.status === 'pending';
      return (
        <View style={isSentByMe ? styles.offerWrapRight : styles.offerWrapLeft}>
          <OfferCard
            amount={currentMessage.offer.amount}
            status={currentMessage.offer.status}
            isSentByMe={isSentByMe}
            canRespond={canRespond}
            onAccept={() => handleOfferResponse(currentMessage._id, true)}
            onReject={() => handleOfferResponse(currentMessage._id, false)}
            createdAt={currentMessage.createdAt}
          />
        </View>
      );
    }

    // Bulles classiques (acheteur droite orange, vendeur gauche gris)
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          right: {backgroundColor: '#FF6B35'},
          left: {backgroundColor: '#F0F0F0'},
        }}
        textStyle={{
          right: {color: '#fff'},
          left: {color: '#222'},
        }}
        timeTextStyle={{
          right: {color: '#fff', opacity: 0.8},
          left: {color: '#666'},
        }}
      />
    );
  };

  const renderSend = props => (
    <Send {...props} containerStyle={styles.sendContainer}>
      <Text style={styles.sendText}>Envoyer</Text>
    </Send>
  );

  return (
    <View style={{flex: 1, backgroundColor: '#fff'}}>
      {/* Bouton "Faire une offre" — visible côté ACHETEUR uniquement */}
      {isBuyer && (
        <TouchableOpacity
          style={styles.offerButton}
          onPress={() => setOfferModalVisible(true)}
          activeOpacity={0.8}>
          <Text style={styles.offerButtonText}>💰 Faire une offre</Text>
        </TouchableOpacity>
      )}

      <GiftedChat
        messages={messages}
        onSend={onSend}
        user={{
          _id: currentUser._id,
          name: currentUser.name,
          avatar: currentUser.avatar,
        }}
        renderBubble={renderBubble}
        renderSend={renderSend}
        renderAvatarOnTop
        placeholder="Écrire un message..."
        inverted={true}
        alwaysShowSend
        showUserAvatar={false}
        locale="fr"
      />

      {/* Modal pour saisir le montant de l'offre */}
      <OfferModal
        visible={offerModalVisible}
        productPrice={conversation.product?.price}
        onClose={() => setOfferModalVisible(false)}
        onSubmit={handleMakeOffer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: 240,
  },
  headerImage: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: '#fff',
    marginRight: 10,
  },
  headerTextWrap: {flex: 1},
  headerName: {color: '#fff', fontWeight: 'bold', fontSize: 15},
  headerProduct: {color: '#fff', fontSize: 11, opacity: 0.9},
  offerButton: {
    backgroundColor: '#FFB627',
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  offerButtonText: {color: '#fff', fontWeight: 'bold', fontSize: 15},
  sendContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  sendText: {color: '#FF6B35', fontWeight: 'bold'},
  offerWrapLeft: {marginLeft: 8, marginBottom: 4, alignItems: 'flex-start'},
  offerWrapRight: {marginRight: 8, marginBottom: 4, alignItems: 'flex-end'},
});

export default ChatScreen;
