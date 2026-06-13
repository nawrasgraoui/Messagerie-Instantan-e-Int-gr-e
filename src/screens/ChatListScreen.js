/**
 * ChatListScreen — Écran "Liste des Discussions" (Livrable UX/UI #1)
 *
 * Affiche les conversations actives de l'utilisateur courant avec :
 * - Photo (avatar) de l'interlocuteur
 * - Photo de l'objet concerné
 * - Nom de l'interlocuteur
 * - Dernier message envoyé
 */
import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useAuth} from '../context/AuthContext';
import {subscribeToConversations} from '../services/chatService';
import ConversationItem from '../components/ConversationItem';

const ChatListScreen = ({navigation}) => {
  const {currentUser} = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToConversations(currentUser._id, convs => {
      setConversations(convs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [currentUser._id]);

  const handlePressConversation = conversation => {
    navigation.navigate('Chat', {conversation});
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#FF6B35" />
        <Text style={styles.loadingText}>Chargement des discussions...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={conversations}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <ConversationItem
            conversation={item}
            currentUserId={currentUser._id}
            onPress={() => handlePressConversation(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucune discussion pour le moment.</Text>
            <Text style={styles.emptySubText}>
              (Les conversations apparaîtront ici dès qu'un acheteur contacte un vendeur.)
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {marginTop: 12, color: '#666'},
  empty: {padding: 40, alignItems: 'center'},
  emptyText: {fontSize: 16, color: '#333', textAlign: 'center'},
  emptySubText: {marginTop: 8, fontSize: 13, color: '#999', textAlign: 'center'},
});

export default ChatListScreen;
