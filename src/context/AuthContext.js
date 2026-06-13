/**
 * AuthContext — Gère l'utilisateur "connecté".
 *
 * NOTE : Le mini-projet 1 (Authentification) n'est pas dans notre périmètre.
 * On simule donc un utilisateur connecté. Pour tester le chat à deux,
 * change la valeur initiale de currentUser sur les 2 appareils.
 *
 * Sur l'appareil A : currentUser = USERS.buyer
 * Sur l'appareil B : currentUser = USERS.seller
 */
import React, { createContext, useContext, useState } from 'react';

// Utilisateurs de démo (correspondent aux IDs dans seedData.js)
export const USERS = {
  buyer: {
    _id: 'user_buyer_1',
    name: 'Ayoub Acheteur',
    avatar: 'https://i.pravatar.cc/150?u=ayoub1',
  },
  seller: {
    _id: 'user_seller_1',
    name: 'Nawras Vendeuse',
    avatar: 'https://i.pravatar.cc/150?u=nawras1',
  },
};

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // 👇 CHANGE ICI pour basculer entre acheteur et vendeur
  const [currentUser, setCurrentUser] = useState(USERS.buyer);

  const switchUser = () => {
    setCurrentUser(prev =>
      prev._id === USERS.buyer._id ? USERS.seller : USERS.buyer,
    );
  };

  return (
    <AuthContext.Provider value={{ currentUser, switchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider');
  }
  return ctx;
};
