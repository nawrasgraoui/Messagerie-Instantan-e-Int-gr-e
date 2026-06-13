/**
 * OfferModal — Popup qui s'affiche quand l'acheteur clique sur "Faire une offre".
 * Permet de saisir le montant proposé.
 */
import React, {useState, useEffect} from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

const OfferModal = ({visible, productPrice, onClose, onSubmit}) => {
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setAmount('');
      setError('');
    }
  }, [visible]);

  const handleSubmit = () => {
    const num = Number(amount);
    if (!num || num <= 0) {
      setError('Saisis un montant valide.');
      return;
    }
    if (productPrice && num >= productPrice) {
      setError(`Ton offre doit être inférieure à ${productPrice} MAD.`);
      return;
    }
    onSubmit(num);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>💰 Faire une offre</Text>
          {productPrice && (
            <Text style={styles.subtitle}>
              Prix demandé : <Text style={{fontWeight: 'bold'}}>{productPrice} MAD</Text>
            </Text>
          )}

          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Ton offre"
              placeholderTextColor="#999"
              keyboardType="number-pad"
              value={amount}
              onChangeText={text => {
                setAmount(text);
                setError('');
              }}
              autoFocus
            />
            <Text style={styles.currency}>MAD</Text>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.btn, styles.btnCancel]}
              onPress={onClose}>
              <Text style={styles.btnCancelText}>Annuler</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btn, styles.btnSubmit]}
              onPress={handleSubmit}>
              <Text style={styles.btnSubmitText}>Envoyer l'offre</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: '#fff',
    padding: 24,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  title: {fontSize: 20, fontWeight: 'bold', color: '#222', marginBottom: 6},
  subtitle: {fontSize: 14, color: '#666', marginBottom: 18},
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FF6B35',
    paddingVertical: 14,
  },
  currency: {fontSize: 16, color: '#999', fontWeight: 'bold'},
  error: {color: '#E74C3C', fontSize: 13, marginBottom: 8},
  actions: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  btn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  btnCancel: {backgroundColor: '#F0F0F0', marginRight: 6},
  btnCancelText: {color: '#666', fontWeight: 'bold'},
  btnSubmit: {backgroundColor: '#FF6B35'},
  btnSubmitText: {color: '#fff', fontWeight: 'bold'},
});

export default OfferModal;
