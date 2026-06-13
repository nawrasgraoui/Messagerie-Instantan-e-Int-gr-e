/**
 * OfferCard — Carte d'offre dans le fil de discussion (style Wallapop).
 *
 * Affiche le montant proposé. Si l'utilisateur courant est le destinataire
 * et que l'offre est en attente, affiche les boutons Accepter / Refuser.
 * Sinon affiche le statut (En attente / Acceptée / Refusée).
 */
import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import dayjs from 'dayjs';

const STATUS_LABEL = {
  pending: '⏳ En attente',
  accepted: '✅ Acceptée',
  rejected: '❌ Refusée',
};

const STATUS_COLOR = {
  pending: '#FFB627',
  accepted: '#2ECC71',
  rejected: '#E74C3C',
};

const OfferCard = ({
  amount,
  status,
  isSentByMe,
  canRespond,
  onAccept,
  onReject,
  createdAt,
}) => {
  return (
    <View style={[styles.card, isSentByMe && styles.cardRight]}>
      <Text style={styles.label}>💰 Offre de négociation</Text>
      <Text style={styles.amount}>{amount} MAD</Text>

      <View style={[styles.statusBadge, {backgroundColor: STATUS_COLOR[status]}]}>
        <Text style={styles.statusText}>{STATUS_LABEL[status]}</Text>
      </View>

      {/* Boutons Accepter / Refuser — uniquement pour le destinataire en attente */}
      {canRespond && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.btn, styles.btnAccept]}
            onPress={onAccept}
            activeOpacity={0.8}>
            <Text style={styles.btnText}>Accepter</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, styles.btnReject]}
            onPress={onReject}
            activeOpacity={0.8}>
            <Text style={styles.btnText}>Refuser</Text>
          </TouchableOpacity>
        </View>
      )}

      {createdAt && (
        <Text style={styles.time}>{dayjs(createdAt).format('HH:mm')}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF8F0',
    borderColor: '#FF6B35',
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
    marginVertical: 4,
    minWidth: 220,
    maxWidth: 280,
    alignItems: 'center',
  },
  cardRight: {
    backgroundColor: '#FFEDDB',
  },
  label: {fontSize: 12, color: '#666', marginBottom: 4},
  amount: {fontSize: 24, fontWeight: 'bold', color: '#FF6B35', marginBottom: 8},
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  statusText: {color: '#fff', fontSize: 11, fontWeight: 'bold'},
  actions: {
    flexDirection: 'row',
    marginTop: 6,
    gap: 8,
  },
  btn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 90,
    alignItems: 'center',
  },
  btnAccept: {backgroundColor: '#2ECC71', marginRight: 6},
  btnReject: {backgroundColor: '#E74C3C'},
  btnText: {color: '#fff', fontWeight: 'bold', fontSize: 13},
  time: {marginTop: 6, fontSize: 10, color: '#999'},
});

export default OfferCard;
