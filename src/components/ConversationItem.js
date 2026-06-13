/**
 * ConversationItem — Une ligne dans la liste des discussions.
 * Affiche avatar de l'interlocuteur + photo du produit + dernier message.
 */
import React from 'react';
import {View, Text, Image, TouchableOpacity, StyleSheet} from 'react-native';
import dayjs from 'dayjs';

const ConversationItem = ({conversation, currentUserId, onPress}) => {
  // Détermine qui est l'interlocuteur
  const isCurrentUserBuyer = conversation.buyerId === currentUserId;
  const otherUserName = isCurrentUserBuyer
    ? conversation.sellerName
    : conversation.buyerName;
  const otherUserAvatar = isCurrentUserBuyer
    ? conversation.sellerAvatar
    : conversation.buyerAvatar;

  const lastMsgText = conversation.lastMessage?.text || 'Pas encore de message';
  const lastMsgTime = conversation.lastMessage?.createdAt?.toDate
    ? dayjs(conversation.lastMessage.createdAt.toDate()).fromNow()
    : '';

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      {/* Avatar de l'interlocuteur */}
      <Image source={{uri: otherUserAvatar}} style={styles.avatar} />

      {/* Bloc central : nom + dernier message */}
      <View style={styles.middle}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={1}>
            {otherUserName}
          </Text>
          <Text style={styles.time}>{lastMsgTime}</Text>
        </View>
        <Text style={styles.productTitle} numberOfLines={1}>
          📦 {conversation.product?.title}
        </Text>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {lastMsgText}
        </Text>
      </View>

      {/* Photo du produit (à droite) */}
      <Image source={{uri: conversation.product?.image}} style={styles.productImage} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
    alignItems: 'center',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#eee',
  },
  middle: {
    flex: 1,
    marginHorizontal: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {fontWeight: 'bold', fontSize: 16, color: '#222', flex: 1},
  time: {fontSize: 11, color: '#999', marginLeft: 6},
  productTitle: {fontSize: 12, color: '#FF6B35', marginTop: 2},
  lastMessage: {fontSize: 13, color: '#666', marginTop: 2},
  productImage: {
    width: 50,
    height: 50,
    borderRadius: 6,
    backgroundColor: '#eee',
  },
});

export default ConversationItem;
